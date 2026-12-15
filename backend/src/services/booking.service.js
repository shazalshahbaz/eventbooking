import crypto from "crypto";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";
import { holdTickets, releaseTickets } from "./inventory.service.js";
import { cancelIntentQuietly, refundPayment } from "./payment.service.js";
import { sendBookingConfirmation, sendBookingCancelled } from "./email.service.js";

export const HOLD_MINUTES = 15;

const makeReference = () => `EVT-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

export const createBooking = async ({ user, eventId, ticketId, quantity, attendee, idempotencyKey }) => {
  // 1. Duplicate: wahi key pehle use hui to purani booking wapas
  const existing = await Booking.findOne({ user: user._id, idempotencyKey });
  if (existing) return { booking: existing, duplicate: true };

  // 2. Event aur ticket (qeemat database se, frontend se nahi)
  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, "Event not found");
  if (event.status !== "published") throw new ApiError(400, "This event is not open for booking");
  if (event.startDate < new Date()) throw new ApiError(400, "This event has already started");

  const ticket = event.tickets.id(ticketId);
  if (!ticket) throw new ApiError(404, "Ticket type not found");

  // 3. Qeemat server par
  const unitPrice = ticket.price;
  const subtotal = unitPrice * quantity;
  const total = subtotal; // fees/tax baad mein yahan judenge

  // 4. Atomic hold
  const held = await holdTickets(event._id, ticket._id, quantity);
  if (!held) {
    const left = Math.max(ticket.capacity - ticket.sold, 0);
    throw new ApiError(
      409,
      left === 0 ? "Sorry, this ticket type is sold out" : `Only ${left} ticket(s) left for this type`
    );
  }

  // 5. Booking record; ghalti ho to tickets wapas
  const isFree = total === 0;
  try {
    const booking = await Booking.create({
      user: user._id,
      event: event._id,
      ticketId: ticket._id,
      ticketName: ticket.name,
      eventTitle: event.title,
      unitPrice,
      quantity,
      subtotal,
      total,
      attendee,
      status: isFree ? "confirmed" : "pending",
      holdExpiresAt: isFree ? undefined : new Date(Date.now() + HOLD_MINUTES * 60 * 1000),
      confirmedAt: isFree ? new Date() : undefined,
      payment: { status: isFree ? "not_required" : "none" },
      idempotencyKey,
      reference: makeReference(),
    });

    // Free booking: foran confirmation email (peeche, response nahi rokti)
    if (isFree) sendBookingConfirmation(booking._id);

    return { booking, duplicate: false };
  } catch (err) {
    await releaseTickets(event._id, ticket._id, quantity); // rollback

    // Do requests ek saath aayin aur doosri unique index par takrayi
    if (err.code === 11000 && err.keyPattern?.idempotencyKey) {
      const again = await Booking.findOne({ user: user._id, idempotencyKey });
      if (again) return { booking: again, duplicate: true };
    }
    throw err;
  }
};

// pending ya confirmed booking cancel: tickets wapas, paid ho to refund
export const cancelBooking = async (booking) => {
  if (!["pending", "confirmed"].includes(booking.status)) {
    throw new ApiError(400, `A ${booking.status} booking cannot be cancelled`);
  }
  const wasStatus = booking.status;

  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: { $in: ["pending", "confirmed"] } },
    { $set: { status: "cancelled", cancelledAt: new Date() } },
    { new: true }
  );
  if (!updated) throw new ApiError(409, "Booking was already updated");

  await releaseTickets(updated.event, updated.ticketId, updated.quantity);

  if (wasStatus === "pending") {
    await cancelIntentQuietly(updated);
  } else if (updated.payment?.status === "succeeded") {
    try {
      await refundPayment(updated);
    } catch (err) {
      // refundPayment ne payment.status "refund_failed" kar diya; cancel phir bhi kamyab
      console.error(`Refund failed for booking ${updated._id}:`, err.message);
    }
  }

  const fresh = await Booking.findById(updated._id);
  sendBookingCancelled(fresh._id); // peeche
  return fresh;
};

// Expire hui pending bookings: status badlo aur tickets wapas
export const expirePendingBookings = async () => {
  const stale = await Booking.find({ status: "pending", holdExpiresAt: { $lt: new Date() } }).limit(100);
  let count = 0;

  for (const b of stale) {
    const done = await Booking.findOneAndUpdate(
      { _id: b._id, status: "pending" }, // is beech payment ho gayi to chhoo mat
      { $set: { status: "expired" } },
      { new: true }
    );
    if (done) {
      await releaseTickets(done.event, done.ticketId, done.quantity);
      await cancelIntentQuietly(done);
      count += 1;
    }
  }
  return count;
};