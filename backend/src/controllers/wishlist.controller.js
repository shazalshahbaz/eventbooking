import mongoose from "mongoose";
import Wishlist from "../models/Wishlist.js";
import Event from "../models/Event.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// GET /api/wishlist  (saved published events)
export const listWishlist = asyncHandler(async (req, res) => {
  const items = await Wishlist.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(200)
    .populate({
      path: "event",
      match: { status: "published" },
      select: "-description -gallery -highlights",
    });

  // populate match fail ho to event null: usay hata do
  const events = items.map((i) => i.event).filter(Boolean);
  res.status(200).json(new ApiResponse(200, "Saved events fetched", { events }));
});

// GET /api/wishlist/ids  (sirf IDs: dil ka nishan dikhane ke liye)
export const listIds = asyncHandler(async (req, res) => {
  const items = await Wishlist.find({ user: req.user._id }).select("event").limit(500);
  res.status(200).json(new ApiResponse(200, "Saved ids fetched", { ids: items.map((i) => String(i.event)) }));
});

// POST /api/wishlist/:eventId  (toggle)
export const toggleWishlist = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  if (!mongoose.isValidObjectId(eventId)) throw new ApiError(400, "Invalid event id");

  const removed = await Wishlist.findOneAndDelete({ user: req.user._id, event: eventId });
  if (removed) {
    return res.status(200).json(new ApiResponse(200, "Removed from saved", { saved: false }));
  }

  const event = await Event.findOne({ _id: eventId, status: "published" }).select("_id");
  if (!event) throw new ApiError(404, "Event not found");

  try {
    await Wishlist.create({ user: req.user._id, event: eventId });
  } catch (err) {
    if (err.code !== 11000) throw err; // do click ek saath: pehle hi save ho chuka
  }
  res.status(200).json(new ApiResponse(200, "Saved", { saved: true }));
});