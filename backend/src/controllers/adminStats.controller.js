import User from "../models/User.js";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// GET /api/admin/stats
export const getStats = asyncHandler(async (req, res) => {
  const [roles, suspended, events, bookings, money, recentUsers] = await Promise.all([
    User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
    User.countDocuments({ status: "suspended" }),
    Event.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Booking.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Booking.aggregate([
      { $match: { status: "confirmed" } },
      { $group: { _id: null, revenue: { $sum: "$total" }, tickets: { $sum: "$quantity" } } },
    ]),
    User.find().sort({ createdAt: -1 }).limit(5).select("name email role createdAt"),
  ]);

  const toMap = (rows, keys) => {
    const out = Object.fromEntries(keys.map((k) => [k, 0]));
    rows.forEach((r) => (out[r._id] = r.count));
    return out;
  };

  // Pichle 30 din: naye users aur confirmed bookings ka revenue
  const since = new Date();
  since.setDate(since.getDate() - 29);
  since.setHours(0, 0, 0, 0);

  const [dailyRev, dailyUsers] = await Promise.all([
    Booking.aggregate([
      { $match: { status: "confirmed", confirmedAt: { $gte: since } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$confirmedAt" } },
          revenue: { $sum: "$total" },
          tickets: { $sum: "$quantity" },
        },
      },
    ]),
    User.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, users: { $sum: 1 } } },
    ]),
  ]);
  const revMap = new Map(dailyRev.map((d) => [d._id, d]));
  const userMap = new Map(dailyUsers.map((d) => [d._id, d.users]));
  const series = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    series.push({
      date: key,
      revenue: revMap.get(key)?.revenue || 0,
      tickets: revMap.get(key)?.tickets || 0,
      users: userMap.get(key) || 0,
    });
  }

  res.status(200).json(
    new ApiResponse(200, "Stats fetched", {
      users: { ...toMap(roles, ["customer", "organizer", "admin"]), suspended },
      events: toMap(events, ["draft", "published", "cancelled"]),
      bookings: toMap(bookings, ["pending", "confirmed", "cancelled", "expired"]),
      revenue: money[0]?.revenue || 0,
      ticketsSold: money[0]?.tickets || 0,
      series,
      recentUsers,
    })
  );
});