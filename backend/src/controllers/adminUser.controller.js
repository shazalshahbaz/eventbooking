import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit } from "../services/audit.service.js";

const escapeRegex = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Aakhri active admin ko hatane/girane se roko
const assertNotLastAdmin = async (target) => {
  if (target.role !== "admin" || target.status !== "active") return;
  const others = await User.countDocuments({ role: "admin", status: "active", _id: { $ne: target._id } });
  if (others === 0) throw new ApiError(400, "You cannot remove the last active admin");
};

const findTarget = async (id) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, "User not found");
  return user;
};

// GET /api/admin/users
export const listUsers = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 15;
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    const rx = { $regex: escapeRegex(req.query.search), $options: "i" };
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);
  res.status(200).json(
    new ApiResponse(200, "Users fetched", {
      users,
      pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    })
  );
});

// GET /api/admin/users/:id
export const getUser = asyncHandler(async (req, res) => {
  const user = await findTarget(req.params.id);
  res.status(200).json(new ApiResponse(200, "User fetched", { user }));
});

// PATCH /api/admin/users/:id/role
export const setRole = asyncHandler(async (req, res) => {
  const user = await findTarget(req.params.id);
  const next = req.body.role;

  if (user._id.equals(req.user._id)) throw new ApiError(400, "You cannot change your own role");
  if (user.role === next) throw new ApiError(400, `User is already ${next}`);
  if (user.role === "admin") await assertNotLastAdmin(user);

  const before = user.role;
  user.role = next;
  await user.save();
  await User.updateOne({ _id: user._id }, { $set: { refreshTokens: [] } }); // naya role naye login se

  await logAudit(req, {
    action: "user.role",
    targetType: "user",
    targetId: user._id,
    targetLabel: user.email,
    before: { role: before },
    after: { role: next },
  });
  res.status(200).json(new ApiResponse(200, "Role updated", { user }));
});

// PATCH /api/admin/users/:id/status
export const setStatus = asyncHandler(async (req, res) => {
  const user = await findTarget(req.params.id);
  const next = req.body.status;
  const reason = req.body.reason || "";

  if (user._id.equals(req.user._id)) throw new ApiError(400, "You cannot suspend your own account");
  if (user.status === next) throw new ApiError(400, `User is already ${next}`);
  if (next === "suspended") await assertNotLastAdmin(user);

  const before = user.status;
  user.status = next;
  user.suspendedReason = next === "suspended" ? reason : "";
  await user.save();

  // Suspend: saare login sessions khatam
  if (next === "suspended") await User.updateOne({ _id: user._id }, { $set: { refreshTokens: [] } });

  await logAudit(req, {
    action: next === "suspended" ? "user.suspend" : "user.activate",
    targetType: "user",
    targetId: user._id,
    targetLabel: user.email,
    before: { status: before },
    after: { status: next },
    reason,
  });
  res.status(200).json(new ApiResponse(200, `User is now ${next}`, { user }));
});