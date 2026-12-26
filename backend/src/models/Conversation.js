import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    eventTitle: { type: String, required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    lastMessage: { type: String, default: "" },
    lastMessageAt: { type: Date, default: Date.now },
    unreadCustomer: { type: Number, default: 0 },
    unreadOrganizer: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Ek customer ka ek event par ek hi thread
conversationSchema.index({ event: 1, customer: 1 }, { unique: true });
conversationSchema.index({ customer: 1, lastMessageAt: -1 });
conversationSchema.index({ organizer: 1, lastMessageAt: -1 });

export default mongoose.model("Conversation", conversationSchema);