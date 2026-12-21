import mongoose from "mongoose";
import Review from "../models/Review.js";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit } from "../services/audit.service.js";
import { notify } from "../services/notification.service.js";
import { recalcEventRating } from "../services/review.service.js";

const checkId = (id, label = "id") => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, `Invalid ${label}`);
};

// GET /api/events/:eventId/reviews  (public)
export const listReviews = asyncHandler(async (req, res) => {
  checkId(req.params.eventId, "event id");
  const eventId = new mongoose.Types.ObjectId(req.params.eventId);

  const [reviews, breakdown] = await Promise.all([
    Review.find({ event: eventId }).sort({ createdAt: -1 }).limit(50).select("-user"),
    Review.aggregate([{ $match: { event: eventId } }, { $group: { _id: "$rating", count: { $sum: 1 } } }]),
  ]);
  const stars = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  breakdown.forEach((b) => (stars[b._id] = b.count));

  res.status(200).json(new ApiResponse(200, "Reviews fetched", { reviews, stars }));
});

// GET /api/events/:eventId/reviews/me  (kya main review de sakta hoon?)
export const myReviewStatus = asyncHandler(async (req, res) => {
  checkId(req.params.eventId, "event id");
  const event = await Event.findById(req.params.eventId).select("endDate");
  if (!event) throw new ApiError(404, "Event not found");

  const [booking, mine] = await Promise.all([
    Booking.exists({ event: event._id, user: req.user._id, status: "confirmed" }),
    Review.findOne({ event: event._id, user: req.user._id }).select("-user"),
  ]);
  res.status(200).json(
    new ApiResponse(200, "Review status", {
      canReview: !!booking && event.endDate < new Date(),
      attended: !!booking,
      ended: event.endDate < new Date(),
      review: mine,
    })
  );
});

// PUT /api/events/:eventId/reviews  (naya ya edit)
export const saveReview = asyncHandler(async (req, res) => {
  checkId(req.params.eventId, "event id");
  const event = await Event.findById(req.params.eventId).select("endDate status");
  if (!event) throw new ApiError(404, "Event not found");
  if (event.endDate >= new Date()) throw new ApiError(400, "You can review an event after it has ended");

  const booked = await Booking.exists({ event: event._id, user: req.user._id, status: "confirmed" });
  if (!booked) throw new ApiError(403, "Only people who booked this event can review it");

  const review = await Review.findOneAndUpdate(
    { event: event._id, user: req.user._id },
    { $set: { rating: req.body.rating, comment: req.body.comment || "", userName: req.user.name } },
    { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
  );
  await recalcEventRating(event._id);
    const ev = await Event.findById(event._id).select("owner title");
  if (ev && !ev.owner.equals(req.user._id)) {
    await notify(ev.owner, {
      type: "review.new",
      title: `New ${req.body.rating}-star review`,
      body: ev.title,
      link: `/events/${ev._id}`,
    });
  }
  res.status(200).json(new ApiResponse(200, "Review saved", { review }));
});

// DELETE /api/events/:eventId/reviews  (apna review)
export const deleteOwn = asyncHandler(async (req, res) => {
  checkId(req.params.eventId, "event id");
  const removed = await Review.findOneAndDelete({ event: req.params.eventId, user: req.user._id });
  if (!removed) throw new ApiError(404, "Review not found");
  await recalcEventRating(removed.event);
  res.status(200).json(new ApiResponse(200, "Review deleted"));
});

// POST /api/reviews/:id/reply  (event ka owner)
export const replyToReview = asyncHandler(async (req, res) => {
  checkId(req.params.id, "review id");
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, "Review not found");

  const event = await Event.findById(review.event).select("owner");
  const isOwner = event && event.owner.equals(req.user._id);
  if (!isOwner && req.user.role !== "admin") throw new ApiError(404, "Review not found");

  review.reply = { text: req.body.text, at: new Date() };
  await review.save();
    await notify(review.user, {
    type: "review.reply",
    title: "The organizer replied to your review",
    body: req.body.text.slice(0, 120),
    link: `/events/${review.event}`,
  }); 
  res.status(200).json(new ApiResponse(200, "Reply saved", { review }));
});

// DELETE /api/reviews/:id  (sirf admin)
export const adminDelete = asyncHandler(async (req, res) => {
  checkId(req.params.id, "review id");
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new ApiError(404, "Review not found");
  await recalcEventRating(review.event);
  await logAudit(req, {
    action: "review.delete",
    targetType: "event",
    targetId: review.event,
    targetLabel: `Review by ${review.userName}`,
    before: { rating: review.rating, comment: review.comment },
    reason: req.body?.reason || "",
  });
  res.status(200).json(new ApiResponse(200, "Review removed"));
});