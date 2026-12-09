import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { cancelBooking, createBooking } from "../services/booking.service.js";

const EVENT_FIELDS = "title startDate endDate venue city category tickets";

// Sirf apni booking: dusre ki ho to "not found"
const findOwn = async (id, userId) => {
  const booking = await Booking.findOne({ _id: id, user: userId }).populate("event", EVENT_FIELDS);
  if (!booking) throw new ApiError(404, "Booking not found");
  return booking;
};

// POST /api/bookings
export const create = asyncHandler(async (req, res) => {
  const { eventId, ticketId, quantity, attendee, idempotencyKey } = req.body;

  const { booking, duplicate } = await createBooking({
    user: req.user,
    eventId,
    ticketId,
    quantity,
    attendee,
    idempotencyKey,
  });

  const code = duplicate ? 200 : 201;
  res.status(code).json(
    new ApiResponse(code, duplicate ? "Existing booking returned" : "Booking created", { booking })
  );
});

// GET /api/bookings/my
export const myBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate("event", EVENT_FIELDS)
    .sort({ createdAt: -1 })
    .limit(100);
  res.status(200).json(new ApiResponse(200, "Bookings fetched", { bookings }));
  const EVENT_FIELDS = "title startDate endDate venue city category status tickets";
});

// GET /api/bookings/:id
export const getOne = asyncHandler(async (req, res) => {
  const booking = await findOwn(req.params.id, req.user._id);
  res.status(200).json(new ApiResponse(200, "Booking fetched", { booking }));
});

// POST /api/bookings/:id/cancel
export const cancel = asyncHandler(async (req, res) => {
  const booking = await findOwn(req.params.id, req.user._id);
  await cancelBooking(booking);
  const fresh = await findOwn(req.params.id, req.user._id);
  res.status(200).json(new ApiResponse(200, "Booking cancelled", { booking: fresh }));
});