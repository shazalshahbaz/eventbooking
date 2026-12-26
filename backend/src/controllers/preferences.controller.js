import User from "../models/User.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

// PATCH /api/users/me/preferences  { emailNotifications: boolean }
export const updatePreferences = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { "preferences.emailNotifications": req.body.emailNotifications } },
    { new: true }
  );
  res.status(200).json(new ApiResponse(200, "Preferences saved", { user }));
});