import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { env } from "../config/env.js";
import { requireStripe, createOrGetIntent, syncFromIntent } from "../services/payment.service.js";

const findOwn = async (id, userId) => {
  const booking = await Booking.findOne({ _id: id, user: userId });
  if (!booking) throw new ApiError(404, "Booking not found");
  return booking;
};

// POST /api/bookings/:id/pay
export const pay = asyncHandler(async (req, res) => {
  const booking = await findOwn(req.params.id, req.user._id);
  const intent = await createOrGetIntent(booking);
  res.status(200).json(
    new ApiResponse(200, "Payment ready", {
      clientSecret: intent.client_secret,
      amount: booking.total,
      currency: booking.currency,
    })
  );
});

// POST /api/bookings/:id/verify  (status Stripe se poochha jata hai, frontend ke kehne par nahi)
export const verify = asyncHandler(async (req, res) => {
  const s = requireStripe();
  const booking = await findOwn(req.params.id, req.user._id);
  if (!booking.payment?.intentId) throw new ApiError(400, "No payment started for this booking");

  const intent = await s.paymentIntents.retrieve(booking.payment.intentId);
  const updated = await syncFromIntent(intent);
  res.status(200).json(new ApiResponse(200, "Payment verified", { booking: updated || booking }));
});

// POST /api/webhooks/stripe  (raw body zaroori hai, app.js mein lagta hai)
export const stripeWebhook = async (req, res) => {
  if (!env.stripeWebhookSecret) return res.status(503).send("Webhook not configured");

  let event;
  try {
    event = requireStripe().webhooks.constructEvent(
      req.body, // raw Buffer
      req.headers["stripe-signature"],
      env.stripeWebhookSecret
    );
  } catch (err) {
    return res.status(400).send(`Webhook signature failed: ${err.message}`);
  }

  try {
    if (["payment_intent.succeeded", "payment_intent.payment_failed", "payment_intent.canceled"].includes(event.type)) {
      await syncFromIntent(event.data.object);
    }
    res.status(200).json({ received: true });
  } catch (err) {
    console.error("Webhook processing failed:", err);
    res.status(500).send("Processing failed"); // Stripe dobara bhejega
  }
};