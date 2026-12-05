import rateLimit from "express-rate-limit";
import ApiError from "../utils/ApiError.js";

const make = (options) =>
  rateLimit({
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next) =>
      next(new ApiError(429, "Too many attempts. Please try again later")),
    ...options,
  });

// Register aur reset ke liye
export const authLimiter = make({ windowMs: 15 * 60 * 1000, limit: 20 });

// Login: sirf NAKAM koshishein ginti hain (10 per 15 min)
export const loginLimiter = make({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
});

// Forgot password: 5 per ghanta (email spam se bachne ke liye)
export const forgotLimiter = make({ windowMs: 60 * 60 * 1000, limit: 5 });