import Booking from "../models/Booking.js";
import { releaseTickets } from "./inventory.service.js";
import { cancelIntentQuietly, refundPayment } from "./payment.service.js";
import { sendBookingCancelled } from "./email.service.js";

const REASON = "event_cancelled";
const ACTIVE = ["pending", "confirmed"];

const tryRefund = async (booking) => {
  try {
    await refundPayment(booking);
  } catch (err) {
    console.error(`Refund failed for booking ${booking._id}:`, err.message);
  }
};

// Ek booking: pehle atomically "claim", phir refund, phir email. Do baar chalne par bhi double asar nahi.
const cancelOne = async (b) => {
  const before = await Booking.findOneAndUpdate(
    { _id: b._id, status: { $in: ACTIVE } },
    { $set: { status: "cancelled", cancelledAt: new Date(), cancelReason: REASON } },
    { returnDocument: "before" }
  );
  if (!before) return; // kisi aur ne pehle hi sambhal li

  await releaseTickets(before.event, before.ticketId, before.quantity);

  if (before.status === "pending") {
    await cancelIntentQuietly(before);
  } else if (before.total > 0 && before.payment?.status === "succeeded") {
    await tryRefund(before);
  }

  // Refund ke baad ki halat ke saath email
  sendBookingCancelled(before._id, { byEvent: true });
};

// retryFailed=true: pehle se refund_failed wali bookings dobara try karo
export const processEventCancellation = async (eventId, { retryFailed = false } = {}) => {
  // Kai pass: cancel ke dauraan jo nayi booking beech mein ghus aayi wo bhi pakri jaye
  for (let pass = 0; pass < 3; pass++) {
    const active = await Booking.find({ event: eventId, status: { $in: ACTIVE } }).limit(500);
    if (active.length === 0) break;
    for (const b of active) await cancelOne(b);
  }

  if (retryFailed) {
    const failed = await Booking.find({ event: eventId, status: "cancelled", "payment.status": "refund_failed" });
    for (const b of failed) await tryRefund(b);
  }
};

export const refundSummary = async (eventId) => {
  const [active, failed, refunded] = await Promise.all([
    Booking.countDocuments({ event: eventId, status: { $in: ACTIVE } }),
    Booking.countDocuments({ event: eventId, status: "cancelled", "payment.status": "refund_failed" }),
    Booking.aggregate([
      { $match: { event: eventId, "payment.status": "refunded" } },
      { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$total" } } },
    ]),
  ]);
  return {
    processing: active, // abhi process hona baqi
    failed,
    refunded: refunded[0]?.count || 0,
    refundedAmount: refunded[0]?.amount || 0,
  };
};