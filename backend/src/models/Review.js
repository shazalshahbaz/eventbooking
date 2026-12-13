import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true }, // snapshot, account badalne par bhi dikhe
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 1000, default: "" },
    reply: {
      text: { type: String, trim: true, maxlength: 500 },
      at: Date,
    },
  },
  { timestamps: true }
);

// Ek user ka ek event par ek hi review
reviewSchema.index({ event: 1, user: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);