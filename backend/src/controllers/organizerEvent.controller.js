import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { isCategoryActive } from "../services/category.service.js";
import { processEventCancellation, refundSummary } from "../services/eventCancellation.service.js";

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const serialize = (event) => ({
  ...event.toJSON(),
  ticketsSold: event.tickets.reduce((sum, t) => sum + t.sold, 0),
});

// Organizer ko sirf apne events; admin ko sab. Nahi mila to 404 (wajood bhi nahi batate)
const findOwned = async (req) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== "admin") filter.owner = req.user._id;
  const event = await Event.findOne(filter);
  if (!event) throw new ApiError(404, "Event not found");
  return event;
};

const checkDates = (start, end, { requireFuture }) => {
  if (end <= start) throw new ApiError(400, "End time must be after the start time");
  if (requireFuture && start <= new Date()) throw new ApiError(400, "Start time must be in the future");
};

const checkTicketNames = (tickets) => {
  const names = tickets.map((t) => t.name.trim().toLowerCase());
  if (new Set(names).size !== names.length) throw new ApiError(400, "Ticket type names must be unique");
};

const pickTicket = (t) => ({
  name: t.name,
  description: t.description || "",
  price: t.price,
  capacity: t.capacity,
});

// GET /api/organizer/events
export const listEvents = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 10;
  const isAdmin = req.user.role === "admin";

  const base = isAdmin ? {} : { owner: req.user._id };
  const filter = { ...base };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.title = { $regex: escapeRegex(req.query.search), $options: "i" };

  const [events, total, grouped] = await Promise.all([
    Event.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Event.countDocuments(filter),
    Event.aggregate([{ $match: base }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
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

// GET /api/organizer/events/:id
export const getEvent = asyncHandler(async (req, res) => {
  const event = await findOwned(req);
  res.status(200).json(new ApiResponse(200, "Event fetched", { event: serialize(event) }));
});

// POST /api/organizer/events
export const createEvent = asyncHandler(async (req, res) => {
  const { title, description, category, city, venue, startDate, endDate, tickets, highlights } = req.body;

    if (!(await isCategoryActive(category))) throw new ApiError(400, "This category is not available");
  checkDates(startDate, endDate, { requireFuture: true });
  checkTicketNames(tickets);

  const event = await Event.create({
    owner: req.user._id,
    status: "draft",
    title,
    description,
    category,
    city,
    venue,
    startDate,
    endDate,
    tickets: tickets.map((t) => ({ ...pickTicket(t), sold: 0 })),
    highlights: highlights || [],
    gallery: [],
    organizer: { name: req.user.name, email: req.user.email, verified: false, eventsHosted: 0 },
  });

  res.status(201).json(new ApiResponse(201, "Event created as draft", { event: serialize(event) }));
});

// PATCH /api/organizer/events/:id
export const updateEvent = asyncHandler(async (req, res) => {
  const event = await findOwned(req);
    if (event.status === "pending_review") throw new ApiError(400, "Withdraw the event from review before editing it");

  const b = req.body;
  const start = b.startDate ?? event.startDate;
  const end = b.endDate ?? event.endDate;
  checkDates(start, end, { requireFuture: b.startDate !== undefined });

  const set = {};
  for (const key of ["title", "description", "category", "city", "venue", "startDate", "endDate", "highlights"]) {
    if (b[key] !== undefined) set[key] = b[key];
  }
  if (b.category !== undefined && b.category !== event.category && !(await isCategoryActive(b.category))) {
    throw new ApiError(400, "This category is not available");
  }

  const filter = { _id: event._id, status: { $ne: "cancelled" } };

  if (b.tickets !== undefined) {
    checkTicketNames(b.tickets);

    const existing = new Map(event.tickets.map((t) => [t._id.toString(), t]));
    const incoming = new Set(b.tickets.filter((t) => t._id).map((t) => t._id));

    for (const t of b.tickets) {
      if (t._id && !existing.has(t._id)) throw new ApiError(400, "Unknown ticket type");
    }
    for (const [id, t] of existing) {
      if (!incoming.has(id) && t.sold > 0) {
        throw new ApiError(409, `"${t.name}" has sold tickets and cannot be removed`);
      }
    }

    const nextTickets = b.tickets.map((t) => {
      if (!t._id) return { ...pickTicket(t), sold: 0 };
      const old = existing.get(t._id);
      if (t.capacity < old.sold) {
        throw new ApiError(400, `"${old.name}" already has ${old.sold} sold or held. Quantity cannot be lower`);
      }
      return { _id: old._id, ...pickTicket(t), sold: old.sold };
    });

    set.tickets = nextTickets;
    set.startingPrice = Math.min(...nextTickets.map((t) => t.price));

    // Race guard: tickets ki ginti aur har ticket ka sold wahi ho jo humne parha tha
    filter.$and = [
      { tickets: { $size: event.tickets.length } },
      ...event.tickets.map((t) => ({ tickets: { $elemMatch: { _id: t._id, sold: t.sold } } })),
    ];
  }

  if (Object.keys(set).length === 0) throw new ApiError(400, "Nothing to update");

  const result = await Event.updateOne(filter, { $set: set });
  if (result.matchedCount === 0) {
    throw new ApiError(409, "This event just changed (tickets may have been sold). Please reload and try again");
  }

  const fresh = await Event.findById(event._id);
  res.status(200).json(new ApiResponse(200, "Event updated", { event: serialize(fresh) }));
});

const TRANSITIONS = {
  draft: ["pending_review", "cancelled"],
  pending_review: ["draft", "cancelled"],
  rejected: ["pending_review", "draft", "cancelled"],
  published: ["draft", "cancelled"],
  cancelled: [],
};

// PATCH /api/organizer/events/:id/status
export const setStatus = asyncHandler(async (req, res) => {
  const event = await findOwned(req);
  const next = req.body.status;

  if (!TRANSITIONS[event.status].includes(next)) {
    throw new ApiError(400, `An event that is ${event.status} cannot become ${next}`);
  }

  if (next === "published") {
    throw new ApiError(400, "Submit the event for review. It is published after approval");
  }

  const filter = { _id: event._id, status: event.status };

    let finalStatus = next;
  if (next === "pending_review") {
    if (event.startDate <= new Date()) throw new ApiError(400, "Start time is in the past. Edit the date before submitting");
    if (!event.tickets.length) throw new ApiError(400, "Add at least one ticket type before submitting");
    // Verified organizer: seedha publish
    if (req.user.organizerVerified || req.user.role === "admin") finalStatus = "published";
  }

  if (next === "draft") {
    // Atomic: ek bhi ticket biki ya hold ho to unpublish nahi
    filter.tickets = { $not: { $elemMatch: { sold: { $gt: 0 } } } };
  }

    const result = await Event.updateOne(filter, {
    $set: { status: finalStatus, reviewNote: "" },
  });

  let affectedBookings = 0;
  if (next === "cancelled") {
    affectedBookings = await Booking.countDocuments({
      event: event._id,
      status: { $in: ["pending", "confirmed"] },
    });
    // Peeche chalta hai: organizer ko response ke liye intezar nahi
    processEventCancellation(event._id).catch((err) =>
      console.error("Event cancellation processing failed:", err)
    );
  }

  const fresh = await Event.findById(event._id);
  res.status(200).json(
       new ApiResponse(200, `Event is now ${finalStatus}`, { event: serialize(fresh), affectedBookings })
  );
});


// DELETE /api/organizer/events/:id
export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await findOwned(req);

  const active = await Booking.countDocuments({
    event: event._id,
    status: { $in: ["pending", "confirmed"] },
  });
  if (active > 0) {
    throw new ApiError(409, `This event has ${active} active booking(s). Cancel the event instead of deleting it`);
  }

  await Event.deleteOne({ _id: event._id });
  res.status(200).json(new ApiResponse(200, "Event deleted"));
});

// GET /api/organizer/events/:id/refunds
export const getRefunds = asyncHandler(async (req, res) => {
  const event = await findOwned(req);
  const summary = await refundSummary(event._id);
  res.status(200).json(new ApiResponse(200, "Refund summary fetched", { summary }));
});

// POST /api/organizer/events/:id/refunds/retry
export const retryRefunds = asyncHandler(async (req, res) => {
  const event = await findOwned(req);
  if (event.status !== "cancelled") throw new ApiError(400, "Only a cancelled event has refunds to retry");
  await processEventCancellation(event._id, { retryFailed: true });
  const summary = await refundSummary(event._id);
  res.status(200).json(new ApiResponse(200, "Refunds retried", { summary }));
});