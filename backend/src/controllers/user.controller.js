import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { startSession } from "./auth.controller.js";

// GET /api/users/me
export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, "Profile fetched", { user: req.user }));
});

// PATCH /api/users/me  (sirf naam aur phone; email aur role yahan se nahi badalte)
export const updateProfile = asyncHandler(async (req, res) => {
  const changes = {};
  if (req.body.name !== undefined) changes.name = req.body.name;
  if (req.body.phone !== undefined) changes.phone = req.body.phone;

  const user = await User.findByIdAndUpdate(req.user._id, changes, {
    new: true,
    runValidators: true,
  });
  res.status(200).json(new ApiResponse(200, "Profile updated", { user }));
});

// PATCH /api/users/me/password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password +refreshTokens");

  // 400 (401 nahi): 401 par frontend samjhega login khatam aur logout kar dega
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, "Current password is incorrect");
  }
  if (currentPassword === newPassword) {
    throw new ApiError(400, "New password must be different from the current one");
  }

  user.password = newPassword;
  user.refreshTokens = []; // doosre devices logout
  await user.save();

  // Is device ko naya session de dete hain
  const accessToken = await startSession(user, res);
  res.status(200).json(new ApiResponse(200, "Password changed", { accessToken }));
});

// GET /api/users  (sirf admin)
export const listUsers = asyncHandler(async (req, res) => {
  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).limit(100),
    User.countDocuments(),
  ]);
  res.status(200).json(new ApiResponse(200, "Users fetched", { users, total }));
});