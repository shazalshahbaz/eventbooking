import mongoose from "mongoose";

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Ek user ka ek event sirf ek baar
wishlistSchema.index({ user: 1, event: 1 }, { unique: true });

export default mongoose.model("Wishlist", wishlistSchema);