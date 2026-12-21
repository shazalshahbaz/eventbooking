import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit } from "../services/audit.service.js";
import { notify } from "../services/notification.service.js";
import { processEventCancellation } from "../services/eventCancellation.service.js";

const escapeRegex = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const serialize = (e) => ({ ...e.toJSON(), ticketsSold: e.tickets.reduce((s, t) => s + t.sold, 0) });

const findEvent = async (id) => {
  const event = await Event.findById(id).populate("owner", "name email organizerVerified status");
  if (!event) throw new ApiError(404, "Event not found");
  return event;
};

// GET /api/admin/events
export const listEvents = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 15;
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.title = { $regex: escapeRegex(req.query.search), $options: "i" };

  const [events, total, grouped] = await Promise.all([
    Event.find(filter).populate("owner", "name email organizerVerified")
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Event.countDocuments(filter),
    Event.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);

  const counts = { draft: 0, pending_review: 0, published: 0, rejected: 0, cancelled: 0 };
  grouped.forEach((g) => (counts[g._id] = g.count));
  const totalPages = Math.ceil(total / limit);

  res.status(200).json(
    new ApiResponse(200, "Events fetched", {
      events: events.map(serialize),
      counts,
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    })
  );
});

// GET /api/admin/events/:id
export const getEvent = asyncHandler(async (req, res) => {
  const event = await findEvent(req.params.id);
  res.status(200).json(new ApiResponse(200, "Event fetched", { event: serialize(event) }));
});

// POST /api/admin/events/:id/approve
export const approveEvent = asyncHandler(async (req, res) => {
  const event = await findEvent(req.params.id);
  if (event.startDate <= new Date()) throw new ApiError(400, "This event's start time has already passed");

  // Atomic: sirf pending_review se
  const result = await Event.updateOne(
    { _id: event._id, status: "pending_review" },
    { $set: { status: "published", reviewNote: "", reviewedAt: new Date(), reviewedBy: req.user._id } }
  );
  if (result.matchedCount === 0) throw new ApiError(409, "Only events waiting for review can be approved");

  await logAudit(req, {
    action: "event.approve", targetType: "event", targetId: event._id, targetLabel: event.title,
    before: { status: "pending_review" }, after: { status: "published" },
  });
    await notify(event.owner._id, { type: "event.approved", title: "Event approved", body: event.title, link: "/organizer/events" });
  res.status(200).json(new ApiResponse(200, "Event approved and published", { event: serialize(await findEvent(event._id)) }));
});

// POST /api/admin/events/:id/reject  (reason zaroori)
export const rejectEvent = asyncHandler(async (req, res) => {
  const event = await findEvent(req.params.id);
  const reason = req.body.reason;

  const result = await Event.updateOne(
    { _id: event._id, status: "pending_review" },
    { $set: { status: "rejected", reviewNote: reason, reviewedAt: new Date(), reviewedBy: req.user._id } }
  );
  if (result.matchedCount === 0) throw new ApiError(409, "Only events waiting for review can be rejected");

  await logAudit(req, {
    action: "event.reject", targetType: "event", targetId: event._id, targetLabel: event.title,
    before: { status: "pending_review" }, after: { status: "rejected" }, reason,
  });
    await notify(event.owner._id, { type: "event.rejected", title: "Event rejected", body: `${event.title}: ${reason}`, link: "/organizer/events" });
  res.status(200).json(new ApiResponse(200, "Event rejected", { event: serialize(await findEvent(event._id)) }));
});

// POST /api/admin/events/:id/takedown  (published/pending event band + refunds)
export const takedownEvent = asyncHandler(async (req, res) => {
  const event = await findEvent(req.params.id);
  const reason = req.body.reason;

  const before = event.status;
  const result = await Event.updateOne(
    { _id: event._id, status: { $in: ["published", "pending_review", "rejected", "draft"] } },
    { $set: { status: "cancelled", reviewNote: reason, reviewedAt: new Date(), reviewedBy: req.user._id } }
  );
  if (result.matchedCount === 0) throw new ApiError(409, "This event is already cancelled");

  const affected = await Booking.countDocuments({ event: event._id, status: { $in: ["pending", "confirmed"] } });
  processEventCancellation(event._id).catch((e) => console.error("Takedown processing failed:", e));

  await logAudit(req, {
    action: "event.takedown", targetType: "event", targetId: event._id, targetLabel: event.title,
    before: { status: before }, after: { status: "cancelled" }, reason,
  });
    await notify(event.owner._id, { type: "event.takedown", title: "Event taken down", body: `${event.title}: ${reason}`, link: "/organizer/events" });
  res.status(200).json(
    new ApiResponse(200, "Event taken down", { event: serialize(await findEvent(event._id)), affectedBookings: affected })
  );
});