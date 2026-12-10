import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit } from "../services/audit.service.js";
import { cancelBooking } from "../services/booking.service.js";

const escapeRegex = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/admin/bookings
export const listBookings = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 15;
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.payment) filter["payment.status"] = req.query.payment;
  if (req.query.event) filter.event = req.query.event;
  if (req.query.search) {
    const rx = { $regex: escapeRegex(req.query.search), $options: "i" };
    filter.$or = [{ reference: rx }, { eventTitle: rx }, { "attendee.name": rx }, { "attendee.email": rx }];
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Booking.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);
  res.status(200).json(
    new ApiResponse(200, "Bookings fetched", {
      bookings,
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    })
  );
});

// POST /api/admin/bookings/:id/cancel
export const adminCancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new ApiError(404, "Booking not found");

  const before = { status: booking.status, payment: booking.payment?.status };
  const updated = await cancelBooking(booking); // tickets wapas, paid ho to refund

  await logAudit(req, {
    action: "booking.cancel",
    targetType: "booking",
    targetId: booking._id,
    targetLabel: booking.reference,
    before,
    after: { status: updated.status, payment: updated.payment?.status },
    reason: req.body.reason || "",
  });
  res.status(200).json(new ApiResponse(200, "Booking cancelled", { booking: updated }));
});