import Category from "../models/Category.js";
import Event from "../models/Event.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit } from "../services/audit.service.js";

// GET /api/categories  (public, sirf active)
export const listPublic = asyncHandler(async (req, res) => {
  const categories = await Category.find({ active: true }).sort({ order: 1 });
  res.status(200).json(new ApiResponse(200, "Categories fetched", { categories }));
});

// GET /api/admin/categories  (sab, events ki ginti ke saath)
export const listAdmin = asyncHandler(async (req, res) => {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ order: 1 }),
    Event.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);
  const map = new Map(counts.map((c) => [c._id, c.count]));
  res.status(200).json(
    new ApiResponse(200, "Categories fetched", {
      categories: categories.map((c) => ({ ...c.toJSON(), eventsCount: map.get(c.id) || 0 })),
    })
  );
});

// PATCH /api/admin/categories/:catId  { name?, gradient?, active? }
export const updateCategory = asyncHandler(async (req, res) => {
  const cat = await Category.findOne({ id: req.params.catId });
  if (!cat) throw new ApiError(404, "Category not found");

  const before = { name: cat.name, gradient: cat.gradient, active: cat.active };
  const { name, gradient, active } = req.body;

  if (active === false && cat.active) {
    const others = await Category.countDocuments({ active: true, id: { $ne: cat.id } });
    if (others === 0) throw new ApiError(400, "At least one category must stay active");
  }

  if (name !== undefined) cat.name = name;
  if (gradient !== undefined) cat.gradient = gradient;
  if (active !== undefined) cat.active = active;
  await cat.save();

  await logAudit(req, {
    action: "category.update",
    targetType: "category",
    targetId: cat.id,
    targetLabel: cat.name,
    before,
    after: { name: cat.name, gradient: cat.gradient, active: cat.active },
  });
  res.status(200).json(new ApiResponse(200, "Category updated", { category: cat }));
});