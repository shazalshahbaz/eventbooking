import mongoose from "mongoose";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { saveImage, removeImageFile } from "../middleware/upload.js";

const escapeRegex = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const findOwned = async (req) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") filter.owner = req.user._id;
  const event = await Event.findOne(filter);
  if (!event) throw new ApiError(404, "Event not found");
  return event;
};

// ---------- Image ----------
export const uploadImage = asyncHandler(async (req, res) => {
  const event = await findOwned(req);
  if (event.status === "cancelled") throw new ApiError(400, "A cancelled event cannot be edited");

  const name = await saveImage(req);
  const old = event.bannerUrl;
  await Event.updateOne({ _id: event._id }, { $set: { bannerUrl: `/uploads/${name}` } });
  await removeImageFile(old);

  res.status(200).json(new ApiResponse(200, "Image uploaded", { bannerUrl: `/uploads/${name}` }));
});

export const deleteImage = asyncHandler(async (req, res) => {
  const event = await findOwned(req);
  await removeImageFile(event.bannerUrl);
  await Event.updateOne({ _id: event._id }, { $set: { bannerUrl: "" } });
  res.status(200).json(new ApiResponse(200, "Image removed"));
});

// ---------- Analytics (sab events) ----------
export const overview = asyncHandler(async (req, res) => {
  const ownerFilter = req.user.role === "admin" ? {} : { owner: req.user._id };
  const myEvents = await Event.find(ownerFilter).select("_id status");
  const ids = myEvents.map((e) => e._id);

  const statusCounts = { draft: 0, published: 0, cancelled: 0 };
  myEvents.forEach((e) => (statusCounts[e.status] += 1));

  const [totals] = await Booking.aggregate([
    { $match: { event: { $in: ids }, status: "confirmed" } },
    {
      $group: {
        _id: null,
        revenue: { $sum: "$total" },
        ticketsSold: { $sum: "$quantity" },
        bookings: { $sum: 1 },
        attendees: { $addToSet: "$attendee.email" },
      },
    },
  ]);

  // Pichle 30 din ki rozana sales
  const since = new Date();
  since.setDate(since.getDate() - 29);
  since.setHours(0, 0, 0, 0);

  const daily = await Booking.aggregate([
    { $match: { event: { $in: ids }, status: "confirmed", confirmedAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$confirmedAt" } },
        revenue: { $sum: "$total" },
        tickets: { $sum: "$quantity" },
      },
    },
  ]);
  const byDay = new Map(daily.map((d) => [d._id, d]));
  const series = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    series.push({ date: key, revenue: byDay.get(key)?.revenue || 0, tickets: byDay.get(key)?.tickets || 0 });
  }

  // Top events
  const top = await Booking.aggregate([
    { $match: { event: { $in: ids }, status: "confirmed" } },
    { $group: { _id: "$event", revenue: { $sum: "$total" }, tickets: { $sum: "$quantity" }, title: { $first: "$eventTitle" } } },
    { $sort: { revenue: -1 } },
    { $limit: 5 },
  ]);

  res.status(200).json(
    new ApiResponse(200, "Analytics fetched", {
      events: statusCounts,
      totals: {
        revenue: totals?.revenue || 0,
        ticketsSold: totals?.ticketsSold || 0,
        bookings: totals?.bookings || 0,
        attendees: totals?.attendees?.length || 0,
      },
      series,
      topEvents: top.map((t) => ({ eventId: t._id, title: t.title, revenue: t.revenue, tickets: t.tickets })),
    })
  );
});

// ---------- Analytics (ek event) ----------
export const eventAnalytics = asyncHandler(async (req, res) => {
  const event = await findOwned(req);

  const rows = await Booking.aggregate([
    { $match: { event: event._id, status: "confirmed" } },
    { $group: { _id: "$ticketId", revenue: { $sum: "$total" }, tickets: { $sum: "$quantity" }, bookings: { $sum: 1 } } },
  ]);
  const byTicket = new Map(rows.map((r) => [r._id.toString(), r]));

  const tickets = event.tickets.map((t) => {
    const r = byTicket.get(t._id.toString());
    return {
      ticketId: t._id,
      name: t.name,
      price: t.price,
      capacity: t.capacity,
      held: Math.max(t.sold - (r?.tickets || 0), 0), // pending holds
      sold: r?.tickets || 0,
      revenue: r?.revenue || 0,
      available: Math.max(t.capacity - t.sold, 0),
    };
  });

  const revenue = tickets.reduce((s, t) => s + t.revenue, 0);
  const sold = tickets.reduce((s, t) => s + t.sold, 0);
  const capacity = tickets.reduce((s, t) => s + t.capacity, 0);

  const checkedIn = await Booking.aggregate([
    { $match: { event: event._id, status: "confirmed", checkedInAt: { $exists: true } } },
    { $group: { _id: null, n: { $sum: "$quantity" } } },
  ]);

  res.status(200).json(
    new ApiResponse(200, "Event analytics fetched", {
      event: { _id: event._id, title: event.title, status: event.status },
      summary: {
        revenue,
        ticketsSold: sold,
        capacity,
        sellThrough: capacity ? Math.round((sold / capacity) * 100) : 0,
        checkedIn: checkedIn[0]?.n || 0,
      },
      tickets,
    })
  );
});

// ---------- Attendees ----------
export const listAttendees = asyncHandler(async (req, res) => {
  const event = await findOwned(req);
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

  const filter = { event: event._id, status: req.query.status === "all" ? { $in: ["confirmed", "cancelled"] } : "confirmed" };
  if (req.query.search?.trim()) {
    const rx = { $regex: escapeRegex(req.query.search.trim().slice(0, 100)), $options: "i" };
    filter.$or = [{ "attendee.name": rx }, { "attendee.email": rx }, { reference: rx }];
  }

  const [rows, total] = await Promise.all([
    Booking.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Booking.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);
  res.status(200).json(
    new ApiResponse(200, "Attendees fetched", {
      attendees: rows.map((b) => ({
        bookingId: b._id,
        reference: b.reference,
        name: b.attendee.name,
        email: b.attendee.email,
        ticketName: b.ticketName,
        quantity: b.quantity,
        total: b.total,
        status: b.status,
        bookedAt: b.createdAt,
        checkedInAt: b.checkedInAt || null,
      })),
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    })
  );
});

export const checkIn = asyncHandler(async (req, res) => {
  const event = await findOwned(req);
  if (!mongoose.isValidObjectId(req.params.bookingId)) throw new ApiError(400, "Invalid booking id");
  const undo = req.body?.checkedIn === false;

  const booking = await Booking.findOneAndUpdate(
    { _id: req.params.bookingId, event: event._id, status: "confirmed" },
    undo ? { $unset: { checkedInAt: "" } } : { $set: { checkedInAt: new Date() } },
    { returnDocument: "after" }
  );
  if (!booking) throw new ApiError(404, "Confirmed booking not found for this event");

  res.status(200).json(
    new ApiResponse(200, undo ? "Check-in removed" : "Checked in", {
      bookingId: booking._id,
      checkedInAt: booking.checkedInAt || null,
    })
  );
});

// ---------- CSV ----------
const safeCell = (value) => {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // formula injection se bachao
  return `"${s.replace(/"/g, '""')}"`;
};

export const exportAttendees = asyncHandler(async (req, res) => {
  const event = await findOwned(req);
  const bookings = await Booking.find({ event: event._id, status: "confirmed" }).sort({ createdAt: 1 });

  const header = ["Reference", "Name", "Email", "Ticket", "Quantity", "Total", "Booked at", "Checked in"];
  const lines = [header.map(safeCell).join(",")];
  for (const b of bookings) {
    lines.push(
      [
        b.reference,
        b.attendee.name,
        b.attendee.email,
        b.ticketName,
        b.quantity,
        b.total,
        b.createdAt.toISOString(),
        b.checkedInAt ? b.checkedInAt.toISOString() : "",
      ].map(safeCell).join(",")
    );
  }

  const fileName = `attendees-${event._id}.csv`; // user ke text se nahi banta
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
  res.status(200).send("\uFEFF" + lines.join("\r\n"));
});