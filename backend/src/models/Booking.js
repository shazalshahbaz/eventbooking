import mongoose from "mongoose";

export const BOOKING_STATUS = ["pending", "confirmed", "cancelled", "expired"];

const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    ticketId: { type: mongoose.Schema.Types.ObjectId, required: true },
    // Snapshot: baad mein event ya qeemat badle to purani booking ka record na badle
    ticketName: { type: String, required: true },
    eventTitle: { type: String, required: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1, max: 10 },
    subtotal: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "pkr" },
    attendee: {
      name: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
    },
    status: { type: String, enum: BOOKING_STATUS, default: "pending", index: true },
    holdExpiresAt: { type: Date }, // pending ke liye
    idempotencyKey: { type: String, required: true },
    reference: { type: String, unique: true }, // jaise EVT-8K3M2Q
    // 6B mein Stripe yahan judega
       payment: {
      intentId: String,
      status: { type: String, default: "none" },
      failureMessage: String,
      refundId: String,
      refundAttempts: { type: Number, default: 0 },
    },
    confirmedAt: Date,
    cancelReason: String, // "event_cancelled" jab organizer ne event cancel kiya
    checkedInAt: Date,
    cancelledAt: Date,
  },
  { timestamps: true }
);

// Ek user ki ek key sirf ek booking: duplicate booking ki asli hifazat
bookingSchema.index({ user: 1, idempotencyKey: 1 }, { unique: true });
bookingSchema.index({ status: 1, holdExpiresAt: 1 });

export default mongoose.model("Booking", bookingSchema);