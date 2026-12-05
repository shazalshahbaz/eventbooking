import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../utils/tokens.js";

// Sirf logged-in users
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new ApiError(401, "Please log in to continue");
  }

  let payload;
  try {
    payload = verifyAccessToken(header.split(" ")[1]);
  } catch (err) {
    throw new ApiError(401, err.name === "TokenExpiredError" ? "Access token expired" : "Invalid token");
  }

  const user = await User.findById(payload.sub);
  if (!user) throw new ApiError(401, "This account no longer exists");

  req.user = user;
  next();
});

// Sirf kuch roles: router.get("/", protect, authorize("admin"), handler)
// 401 = "aap kaun hain?", 403 = "aap ko ijazat nahi"
export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, "You do not have permission to do this"));
    }
    next();
  };