import Event from "../models/Event.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// User ka likha text regex mein jaane se pehle safe banata hai
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseDate = (value, name) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new ApiError(400, `Invalid ${name}`);
  return date;
};

const parseNumber = (value, name) => {
  const num = Number(value);
  if (Number.isNaN(num) || num < 0) throw new ApiError(400, `Invalid ${name}`);
  return num;
};

const SORTS = {
  popular: { attendees: -1, _id: 1 },
  date: { startDate: 1, _id: 1 },
  dateDesc: { startDate: -1, _id: 1 },
  priceAsc: { startingPrice: 1, _id: 1 },
  priceDesc: { startingPrice: -1, _id: 1 },
};

// GET /api/events
export const getEvents = asyncHandler(async (req, res) => {
  const { search, category, city, dateFrom, dateTo, minPrice, maxPrice, sort = "popular" } =
    req.query;

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 9, 1), 50);

    const filter = { status: "published" };

  // Date: by default sirf aane wale events
  filter.startDate = { $gte: dateFrom ? parseDate(dateFrom, "dateFrom") : new Date() };
  if (dateTo) {
    const end = parseDate(dateTo, "dateTo");
    end.setHours(23, 59, 59, 999);
    filter.startDate.$lte = end;
  }

  if (search?.trim()) filter.title = { $regex: escapeRegex(search.trim()), $options: "i" };
  if (category) filter.category = { $in: category.split(",") };
  if (city) filter.city = { $in: city.split(",") };

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.startingPrice = {};
    if (minPrice !== undefined) filter.startingPrice.$gte = parseNumber(minPrice, "minPrice");
    if (maxPrice !== undefined) filter.startingPrice.$lte = parseNumber(maxPrice, "maxPrice");
  }

  const sortBy = SORTS[sort] || SORTS.popular;

  const [events, total] = await Promise.all([
    Event.find(filter)
      .select("-description -gallery -highlights") // list ko halka rakhte hain
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit),
    Event.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);

  res.status(200).json(
    new ApiResponse(200, "Events fetched", {
      events,
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    })
  );
});

// GET /api/events/filters  (filter panel ke options)
export const getFilterOptions = asyncHandler(async (req, res) => {
  const upcoming = { status: "published", startDate: { $gte: new Date() } };

  const [cities, categories, price] = await Promise.all([
    Event.distinct("city", upcoming),
    Event.aggregate([
      { $match: upcoming },
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Event.aggregate([
      { $match: upcoming },
      { $group: { _id: null, min: { $min: "$startingPrice" }, max: { $max: "$startingPrice" } } },
    ]),
  ]);

  res.status(200).json(
    new ApiResponse(200, "Filter options fetched", {
      cities: cities.sort(),
      categories: categories.map((c) => ({ id: c._id, count: c.count })),
      price: price[0] ? { min: price[0].min, max: price[0].max } : { min: 0, max: 0 },
    })
  );
});

// GET /api/events/:id
export const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, status: "published" });
  if (!event) throw new ApiError(404, "Event not found");
  res.status(200).json(new ApiResponse(200, "Event fetched", { event }));
});

// GET /api/events/:id/related
export const getRelatedEvents = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new ApiError(404, "Event not found");

    const related = await Event.find({
    _id: { $ne: event._id },
    status: "published",
    startDate: { $gte: new Date() },
    $or: [{ category: event.category }, { city: event.city }],
  })
    .select("-description -gallery -highlights")
    .sort({ attendees: -1 })
    .limit(4);

  res.status(200).json(new ApiResponse(200, "Related events fetched", { events: related }));
});