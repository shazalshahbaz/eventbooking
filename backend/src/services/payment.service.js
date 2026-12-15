import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";
import { stripe } from "../config/stripe.js";
import { env } from "../config/env.js";
import { holdTickets, releaseTickets } from "./inventory.service.js";
import { sendBookingConfirmation } from "./email.service.js";

export const requireStripe = () => {
  if (!stripe) throw new ApiError(503, "Payments are not configured");
  return stripe;
};

// Stripe chhote unit mein leta hai (Rs 1600 = 160000)
const toMinor = (amount) => Math.round(amount * 100);

// PaymentIntent banao (ya pehle wala wapas do)
export const createOrGetIntent = async (booking) => {
  const s = requireStripe();

  if (booking.status !== "pending") throw new ApiError(400, `Cannot pay for a ${booking.status} booking`);
  if (booking.total === 0) throw new ApiError(400, "This booking does not need payment");
  if (booking.holdExpiresAt && booking.holdExpiresAt < new Date()) {
    throw new ApiError(400, "Your ticket hold has expired. Please book again");
  }

  if (booking.payment?.intentId) {
    const existing = await s.paymentIntents.retrieve(booking.payment.intentId);
    if (!["canceled", "succeeded"].includes(existing.status)) return existing;
  }

  const intent = await s.paymentIntents.create(
    {
      amount: toMinor(booking.total), // qeemat database ki booking se
      currency: env.stripeCurrency,
      automatic_payment_methods: { enabled: true, allow_redirects: "never" },
      description: `${booking.eventTitle} x ${booking.quantity}`,
      metadata: {
        bookingId: booking._id.toString(),
        userId: booking.user.toString(),
        reference: booking.reference,
      },
    },
    { idempotencyKey: `pi-${booking._id}` } // ek booking ka ek hi intent
  );

  await Booking.updateOne(
    { _id: booking._id },
    { $set: { "payment.intentId": intent.id, "payment.status": "requires_payment" } }
  );
  return intent;
};

export const refundPayment = async (booking) => {
  const s = requireStripe();
  const attempt = booking.payment?.refundAttempts || 0;

  try {
    const refund = await s.refunds.create(
      { payment_intent: booking.payment.intentId },
      { idempotencyKey: `refund-${booking._id}-${attempt}` } // retry par nayi key
    );
    await Booking.updateOne(
      { _id: booking._id },
      {
        $set: { "payment.status": "refunded", "payment.refundId": refund.id },
        $inc: { "payment.refundAttempts": 1 },
      }
    );
  } catch (err) {
    // Pehle hi refund ho chuka ho to wo kamyabi hai
    if (err.code === "charge_already_refunded") {
      await Booking.updateOne({ _id: booking._id }, { $set: { "payment.status": "refunded" } });
      return;
    }
    await Booking.updateOne(
      { _id: booking._id },
      {
        $set: { "payment.status": "refund_failed", "payment.failureMessage": err.message },
        $inc: { "payment.refundAttempts": 1 },
      }
    );
    throw err;
  }
};

// Pending booking cancel/expire ho to Stripe ka intent bhi band (na ho paye to koi masla nahi)
export const cancelIntentQuietly = async (booking) => {
  if (!stripe || !booking.payment?.intentId) return;
  try {
    await stripe.paymentIntents.cancel(booking.payment.intentId);
  } catch (err) {
    console.warn("Could not cancel intent:", err.message);
  }
};

const confirmPaid = (bookingId, fromStatuses) =>
  Booking.findOneAndUpdate(
    { _id: bookingId, status: { $in: fromStatuses } },
    {
      $set: { status: "confirmed", confirmedAt: new Date(), "payment.status": "succeeded" },
      $unset: { holdExpiresAt: "" },
    },
    { new: true }
  );

const handleSucceeded = async (booking, intent) => {
  // Raqam ya currency match na kare to confirm nahi karte
  if (intent.amount !== toMinor(booking.total) || intent.currency !== booking.currency) {
    console.error(`Payment mismatch for booking ${booking._id}`);
    await Booking.updateOne({ _id: booking._id }, { $set: { "payment.status": "amount_mismatch" } });
    return booking;
  }

  // Aam raasta: pending se confirmed (atomic: webhook do baar aaye to doosri baar null)
  const confirmed = await confirmPaid(booking._id, ["pending"]);
  if (confirmed) {
    sendBookingConfirmation(booking._id); // peeche, ek hi baar
    return confirmed;
  }

  const current = await Booking.findById(booking._id);
  if (current.status === "confirmed") return current; // pehle hi ho chuki

  if (["expired", "cancelled"].includes(current.status)) {
    // Event cancel hone ke baad aayi payment: revive nahi, seedha refund
    if (current.cancelReason === "event_cancelled") {
      await refundPayment({ ...current.toObject(), payment: { ...current.payment, intentId: intent.id } });
      return Booking.findById(booking._id);
    }

    // Hold expire/cancel ho chuka tha magar paisa aa gaya: tickets dobara lene ki koshish
    const held = await holdTickets(current.event, current.ticketId, current.quantity);
    if (held) {
      const revived = await confirmPaid(current._id, ["expired", "cancelled"]);
      if (revived) {
        sendBookingConfirmation(current._id);
        return revived;
      }
      await releaseTickets(current.event, current.ticketId, current.quantity);
    } else {
      // Tickets bik chuki hain: paisa wapas
      await refundPayment({ ...current.toObject(), payment: { ...current.payment, intentId: intent.id } });
    }
  }
  return Booking.findById(booking._id);
};

const handleCanceled = async (booking) => {
  const cancelled = await Booking.findOneAndUpdate(
    { _id: booking._id, status: "pending" },
    { $set: { status: "cancelled", cancelledAt: new Date(), "payment.status": "canceled" } },
    { new: true }
  );
  if (cancelled) await releaseTickets(cancelled.event, cancelled.ticketId, cancelled.quantity);
  return cancelled || Booking.findById(booking._id);
};

const handleFailed = async (booking, intent) => {
  // Booking pending hi rehti hai, user dobara card try kar sakta hai
  await Booking.updateOne(
    { _id: booking._id, status: "pending" },
    {
      $set: {
        "payment.status": "failed",
        "payment.failureMessage": intent.last_payment_error?.message || "Payment failed",
      },
    }
  );
  return Booking.findById(booking._id);
};

// Webhook aur verify dono yehi function chalate hain
export const syncFromIntent = async (intent) => {
  const bookingId = intent.metadata?.bookingId;
  if (!bookingId) return null;

  const booking = await Booking.findById(bookingId);
  if (!booking) return null;
  if (booking.payment?.intentId && booking.payment.intentId !== intent.id) return booking; // purana intent

  if (intent.status === "succeeded") return handleSucceeded(booking, intent);
  if (intent.status === "canceled") return handleCanceled(booking);
  if (intent.status === "requires_payment_method" && intent.last_payment_error) {
    return handleFailed(booking, intent);
  }
  return booking;
};