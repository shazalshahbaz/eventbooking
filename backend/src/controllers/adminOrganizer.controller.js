import User from "../models/User.js";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit } from "../services/audit.service.js";

const escapeRegex = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/admin/organizers
export const listOrganizers = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 15;
  const filter = { role: "organizer" };
  if (req.query.search) {
    const rx = { $regex: escapeRegex(req.query.search), $options: "i" };
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const [organizers, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);
  const ids = organizers.map((o) => o._id);

  const [eventCounts, sales] = await Promise.all([
    Event.aggregate([{ $match: { owner: { $in: ids } } }, { $group: { _id: "$owner", events: { $sum: 1 } } }]),
    Booking.aggregate([
      { $lookup: { from: "events", localField: "event", foreignField: "_id", as: "ev" } },
      { $unwind: "$ev" },
      { $match: { "ev.owner": { $in: ids }, status: "confirmed" } },
      { $group: { _id: "$ev.owner", revenue: { $sum: "$total" }, tickets: { $sum: "$quantity" } } },
    ]),
  ]);
  const ec = new Map(eventCounts.map((e) => [String(e._id), e.events]));
  const sm = new Map(sales.map((s) => [String(s._id), s]));

  const totalPages = Math.ceil(total / limit);
  res.status(200).json(
    new ApiResponse(200, "Organizers fetched", {
      organizers: organizers.map((o) => ({
        ...o.toJSON(),
        eventsCount: ec.get(String(o._id)) || 0,
        revenue: sm.get(String(o._id))?.revenue || 0,
        ticketsSold: sm.get(String(o._id))?.tickets || 0,
      })),
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    })
  );
});

// PATCH /api/admin/organizers/:id/verify  { verified: true|false }
export const setVerified = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: "organizer" });
  if (!user) throw new ApiError(404, "Organizer not found");

  const next = req.body.verified === true;
  const before = user.organizerVerified;
  user.organizerVerified = next;
  await user.save();

  // Public event page par "Verified" badge isi se aata hai
  await Event.updateMany({ owner: user._id }, { $set: { "organizer.verified": next } });

  await logAudit(req, {
    action: next ? "organizer.verify" : "organizer.unverify",
    targetType: "user", targetId: user._id, targetLabel: user.email,
    before: { verified: before }, after: { verified: next },
  });
  res.status(200).json(new ApiResponse(200, next ? "Organizer verified" : "Verification removed", { user }));
});