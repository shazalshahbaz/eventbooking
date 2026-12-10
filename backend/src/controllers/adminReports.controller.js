import User from "../models/User.js";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import AuditLog from "../models/AuditLog.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { toCsv, sendCsv } from "../utils/csv.js";

const dayKey = (d) => d.toISOString().slice(0, 10);

// GET /api/admin/payments
export const paymentOverview = asyncHandler(async (req, res) => {
  const rows = await Booking.aggregate([
    { $match: { total: { $gt: 0 } } },
    { $group: { _id: "$payment.status", count: { $sum: 1 }, amount: { $sum: "$total" } } },
  ]);
  const by = Object.fromEntries(rows.map((r) => [r._id || "none", { count: r.count, amount: r.amount }]));
  const pick = (k) => by[k] || { count: 0, amount: 0 };

  const recent = await Booking.find({
    total: { $gt: 0 },
    "payment.status": { $in: ["succeeded", "refunded", "failed", "refund_failed", "amount_mismatch"] },
  })
    .sort({ updatedAt: -1 })
    .limit(10)
    .select("reference eventTitle total payment status updatedAt");

  res.status(200).json(
    new ApiResponse(200, "Payment overview fetched", {
      succeeded: pick("succeeded"),
      refunded: pick("refunded"),
      failed: pick("failed"),
      refundFailed: pick("refund_failed"),
      mismatch: pick("amount_mismatch"),
      awaiting: {
        count: pick("none").count + pick("requires_payment").count,
        amount: pick("none").amount + pick("requires_payment").amount,
      },
      recent,
    })
  );
});

// GET /api/admin/analytics/revenue?days=30
export const revenueAnalytics = asyncHandler(async (req, res) => {
  const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 7), 365);
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const match = { status: "confirmed", total: { $gt: 0 } };

  const [daily, byCategory, topEvents, topOrganizers] = await Promise.all([
    Booking.aggregate([
      { $match: { ...match, confirmedAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$confirmedAt" } },
          revenue: { $sum: "$total" },
          tickets: { $sum: "$quantity" },
        },
      },
    ]),
    Booking.aggregate([
      { $match: match },
      { $lookup: { from: "events", localField: "event", foreignField: "_id", as: "ev" } },
      { $unwind: "$ev" },
      { $group: { _id: "$ev.category", revenue: { $sum: "$total" }, tickets: { $sum: "$quantity" } } },
      { $sort: { revenue: -1 } },
    ]),
    Booking.aggregate([
      { $match: match },
      { $group: { _id: "$event", title: { $first: "$eventTitle" }, revenue: { $sum: "$total" }, tickets: { $sum: "$quantity" } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]),
    Booking.aggregate([
      { $match: match },
      { $lookup: { from: "events", localField: "event", foreignField: "_id", as: "ev" } },
      { $unwind: "$ev" },
      { $group: { _id: "$ev.owner", revenue: { $sum: "$total" }, tickets: { $sum: "$quantity" } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "u" } },
      { $unwind: { path: "$u", preserveNullAndEmptyArrays: true } },
      { $project: { revenue: 1, tickets: 1, name: "$u.name", email: "$u.email" } },
    ]),
  ]);

  const map = new Map(daily.map((d) => [d._id, d]));
  const series = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const k = dayKey(d);
    series.push({ date: k, revenue: map.get(k)?.revenue || 0, tickets: map.get(k)?.tickets || 0 });
  }

  res.status(200).json(
    new ApiResponse(200, "Revenue analytics fetched", {
      days,
      total: series.reduce((s, d) => s + d.revenue, 0),
      series,
      byCategory: byCategory.map((c) => ({ category: c._id, revenue: c.revenue, tickets: c.tickets })),
      topEvents: topEvents.map((e) => ({ eventId: e._id, title: e.title, revenue: e.revenue, tickets: e.tickets })),
      topOrganizers: topOrganizers.map((o) => ({
        userId: o._id, name: o.name, email: o.email, revenue: o.revenue, tickets: o.tickets,
      })),
    })
  );
});

// GET /api/admin/audit-logs
export const listAuditLogs = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 20;
  const filter = {};
  if (req.query.action) filter.action = req.query.action;
  if (req.query.targetType) filter.targetType = req.query.targetType;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    AuditLog.countDocuments(filter),
  ]);
  const totalPages = Math.ceil(total / limit);
  res.status(200).json(
    new ApiResponse(200, "Audit logs fetched", {
      logs,
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    })
  );
});

// ---------- CSV exports ----------
export const exportUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: 1 });
  sendCsv(
    res,
    "users.csv",
    toCsv(
      ["Name", "Email", "Role", "Status", "Verified organizer", "Joined"],
      users.map((u) => [u.name, u.email, u.role, u.status, u.organizerVerified ? "yes" : "no", u.createdAt])
    )
  );
});

export const exportEvents = asyncHandler(async (req, res) => {
  const events = await Event.find().populate("owner", "email").sort({ createdAt: 1 });
  sendCsv(
    res,
    "events.csv",
    toCsv(
      ["Title", "Status", "Category", "City", "Venue", "Starts", "Organizer email", "Tickets sold", "Capacity"],
      events.map((e) => [
        e.title, e.status, e.category, e.city, e.venue, e.startDate, e.owner?.email || "",
        e.tickets.reduce((s, t) => s + t.sold, 0),
        e.tickets.reduce((s, t) => s + t.capacity, 0),
      ])
    )
  );
});

export const exportBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find().sort({ createdAt: 1 });
  sendCsv(
    res,
    "bookings.csv",
    toCsv(
      ["Reference", "Event", "Ticket", "Qty", "Total", "Status", "Payment", "Attendee", "Email", "Created"],
      bookings.map((b) => [
        b.reference, b.eventTitle, b.ticketName, b.quantity, b.total, b.status,
        b.payment?.status, b.attendee.name, b.attendee.email, b.createdAt,
      ])
    )
  );
});

export const exportPayments = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ total: { $gt: 0 } }).sort({ createdAt: 1 });
  sendCsv(
    res,
    "payments.csv",
    toCsv(
      ["Reference", "Event", "Amount", "Currency", "Payment status", "Booking status", "Intent", "Created"],
      bookings.map((b) => [
        b.reference, b.eventTitle, b.total, b.currency, b.payment?.status, b.status, b.payment?.intentId, b.createdAt,
      ])
    )
  );
});