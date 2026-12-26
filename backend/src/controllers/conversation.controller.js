import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Event from "../models/Event.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { emitToUser } from "../socket.js";

const idOf = (x) => String(x?._id ?? x);

// Sirf participant ko milti hai; warna 404 (wajood bhi nahi batate)
const findMine = async (id, userId) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, "Invalid conversation id");
  const conv = await Conversation.findOne({
    _id: id,
    $or: [{ customer: userId }, { organizer: userId }],
  })
    .populate("customer", "name")
    .populate("organizer", "name");
  if (!conv) throw new ApiError(404, "Conversation not found");
  return conv;
};

const shape = (c, userId) => {
  const isCustomer = idOf(c.customer) === String(userId);
  const other = isCustomer ? c.organizer : c.customer;
  return {
    _id: c._id,
    eventId: c.event,
    eventTitle: c.eventTitle,
    other: { name: other?.name || "User" },
    lastMessage: c.lastMessage,
    lastMessageAt: c.lastMessageAt,
    unread: isCustomer ? c.unreadCustomer : c.unreadOrganizer,
  };
};

// Message save, dusre ka unread barhao (atomic), live push
const addMessage = async (conv, senderId, text) => {
  const message = await Message.create({ conversation: conv._id, sender: senderId, text });
  const toCustomer = idOf(conv.organizer) === String(senderId); // organizer ne bheja => customer ko
  await Conversation.updateOne(
    { _id: conv._id },
    {
      $set: { lastMessage: text.slice(0, 120), lastMessageAt: message.createdAt },
      $inc: toCustomer ? { unreadCustomer: 1 } : { unreadOrganizer: 1 },
    }
  );
  const recipient = toCustomer ? idOf(conv.customer) : idOf(conv.organizer);
  emitToUser(recipient, "message", { conversationId: String(conv._id), message });
  return message;
};

// POST /api/conversations  { eventId, text }  (customer shuru karta hai)
export const start = asyncHandler(async (req, res) => {
  const { eventId, text } = req.body;
  const event = await Event.findOne({ _id: eventId, status: "published" }).select("owner title");
  if (!event) throw new ApiError(404, "Event not found");
  if (event.owner.equals(req.user._id)) throw new ApiError(400, "You cannot message yourself");

  let conv = await Conversation.findOne({ event: event._id, customer: req.user._id });
  if (!conv) {
    try {
      conv = await Conversation.create({
        event: event._id,
        eventTitle: event.title,
        customer: req.user._id,
        organizer: event.owner,
      });
    } catch (err) {
      if (err.code !== 11000) throw err; // do click ek saath
      conv = await Conversation.findOne({ event: event._id, customer: req.user._id });
    }
  }

  const message = await addMessage(conv, req.user._id, text);
  res.status(201).json(new ApiResponse(201, "Message sent", { conversation: { _id: conv._id }, message }));
});

// GET /api/conversations
export const list = asyncHandler(async (req, res) => {
  const convs = await Conversation.find({ $or: [{ customer: req.user._id }, { organizer: req.user._id }] })
    .sort({ lastMessageAt: -1 })
    .limit(50)
    .populate("customer", "name")
    .populate("organizer", "name");
  res.status(200).json(
    new ApiResponse(200, "Conversations fetched", { conversations: convs.map((c) => shape(c, req.user._id)) })
  );
});

// GET /api/conversations/unread-count
export const unreadCount = asyncHandler(async (req, res) => {
  const convs = await Conversation.find({ $or: [{ customer: req.user._id }, { organizer: req.user._id }] }).select(
    "customer unreadCustomer unreadOrganizer"
  );
  const unread = convs.reduce(
    (sum, c) => sum + (idOf(c.customer) === String(req.user._id) ? c.unreadCustomer : c.unreadOrganizer),
    0
  );
  res.status(200).json(new ApiResponse(200, "Unread count", { unread }));
});

// GET /api/conversations/:id/messages  (kholte hi apna unread zero)
export const messages = asyncHandler(async (req, res) => {
  const conv = await findMine(req.params.id, req.user._id);
  const isCustomer = idOf(conv.customer) === String(req.user._id);

  await Conversation.updateOne(
    { _id: conv._id },
    { $set: isCustomer ? { unreadCustomer: 0 } : { unreadOrganizer: 0 } }
  );

  const items = await Message.find({ conversation: conv._id }).sort({ createdAt: -1 }).limit(100);
  res.status(200).json(
    new ApiResponse(200, "Messages fetched", {
      conversation: shape(conv, req.user._id),
      messages: items.reverse(),
    })
  );
});

// POST /api/conversations/:id/messages  { text }
export const send = asyncHandler(async (req, res) => {
  const conv = await findMine(req.params.id, req.user._id);
  const message = await addMessage(conv, req.user._id, req.body.text);
  res.status(201).json(new ApiResponse(201, "Message sent", { message }));
});