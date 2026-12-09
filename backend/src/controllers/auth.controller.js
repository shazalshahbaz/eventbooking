import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendEmail } from "../utils/email.js";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { env } from "../config/env.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} from "../utils/tokens.js";
import { REFRESH_COOKIE, setRefreshCookie, clearRefreshCookie } from "../utils/cookies.js";

const MAX_SESSIONS = 5; // ek user ke ziyada se ziyada 5 devices
const DAY_MS = 24 * 60 * 60 * 1000;

// Jab email maujood na ho tab bhi bcrypt chalate hain, taake response ka waqt
// dekh kar koi andaza na laga sake ke email registered hai ya nahi
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

// Naye tokens banata hai, refresh token ka hash save karta hai, cookie lagata hai
export const startSession = async (user, res, oldHash = null) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  // 1. Expired sessions saaf
  await User.updateOne(
    { _id: user._id },
    { $pull: { refreshTokens: { expiresAt: { $lt: new Date() } } } }
  );
  // 2. Purana token hatao (rotation)
  if (oldHash) {
    await User.updateOne({ _id: user._id }, { $pull: { refreshTokens: { tokenHash: oldHash } } });
  }
  // 3. Naya token save; $slice purane sessions kaat deta hai
  await User.updateOne(
    { _id: user._id },
    {
      $push: {
        refreshTokens: {
          $each: [{ tokenHash: hashToken(refreshToken), expiresAt: new Date(Date.now() + env.jwtRefreshDays * DAY_MS) }],
          $slice: -MAX_SESSIONS,
        },
      },
    }
  );

  setRefreshCookie(res, refreshToken);
  return accessToken;
};

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const role = req.body.role === "organizer" ? "organizer" : "customer";

  if (await User.exists({ email })) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({ name, email, password, role });
  const accessToken = await startSession(user, res);

  res.status(201).json(new ApiResponse(201, "Account created", { user, accessToken }));
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  const valid = await bcrypt.compare(password, user ? user.password : DUMMY_HASH);

  // Dono surat mein ek hi message: hacker ko pata na chale email sahi tha ya password
  if (!user || !valid) throw new ApiError(401, "Invalid email or password");
  if (user.status === "suspended") throw new ApiError(403, "Your account has been suspended");

  const accessToken = await startSession(user, res);
  res.status(200).json(new ApiResponse(200, "Logged in", { user, accessToken }));
});

// POST /api/auth/refresh
export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies[REFRESH_COOKIE];
  if (!token) throw new ApiError(401, "Not logged in");

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    clearRefreshCookie(res);
    throw new ApiError(401, "Session expired. Please log in again");
  }

  const hash = hashToken(token);
  const user = await User.findById(payload.sub).select("+refreshTokens");
  if (!user) {
    clearRefreshCookie(res);
    throw new ApiError(401, "This account no longer exists");
  }

  // Token valid hai magar database mein nahi = purana token dobara use hua (REUSE)
  if (!user.refreshTokens.some((t) => t.tokenHash === hash)) {
    await User.updateOne({ _id: user._id }, { $set: { refreshTokens: [] } });
    clearRefreshCookie(res);
    throw new ApiError(401, "Session is no longer valid. Please log in again");
  }
  if (user.status === "suspended") {
    clearRefreshCookie(res);
    throw new ApiError(403, "Your account has been suspended");
  }
  const accessToken = await startSession(user, res, hash);
  res.status(200).json(new ApiResponse(200, "Token refreshed", { user, accessToken }));
});

// POST /api/auth/logout  (access token expire ho tab bhi chalna chahiye)
export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies[REFRESH_COOKIE];
  if (token) {
    await User.updateOne(
      { "refreshTokens.tokenHash": hashToken(token) },
      { $pull: { refreshTokens: { tokenHash: hashToken(token) } } }
    );
  }
  clearRefreshCookie(res);
  res.status(200).json(new ApiResponse(200, "Logged out"));
});

// POST /api/auth/logout-all  (saare devices se logout)
export const logoutAll = asyncHandler(async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { $set: { refreshTokens: [] } });
  clearRefreshCookie(res);
  res.status(200).json(new ApiResponse(200, "Logged out from all devices"));
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, "Current user", { user: req.user }));
});

const RESET_MINUTES = 15;

// POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    await User.updateOne(
      { _id: user._id },
      {
        $set: {
          passwordResetToken: hashToken(token), // database mein sirf hash
          passwordResetExpires: new Date(Date.now() + RESET_MINUTES * 60 * 1000),
        },
      }
    );

    const link = `${env.clientUrl}/reset-password/${token}`;
    try {
      await sendEmail({
        to: user.email,
        subject: "Reset your Eventify password",
        text: `Hi ${user.name},\n\nReset your password using this link (valid for ${RESET_MINUTES} minutes):\n${link}\n\nIf you did not ask for this, you can ignore this email.`,
      });
    } catch (err) {
      console.error("Reset email failed:", err.message);
      await User.updateOne(
        { _id: user._id },
        { $unset: { passwordResetToken: "", passwordResetExpires: "" } }
      );
    }
  }

  // Email ho ya na ho, jawab hamesha ek jaisa
  res
    .status(200)
    .json(new ApiResponse(200, "If an account with that email exists, a reset link has been sent"));
});

// POST /api/auth/reset-password/:token
export const resetPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    passwordResetToken: hashToken(req.params.token),
    passwordResetExpires: { $gt: new Date() },
  }).select("+refreshTokens");

  if (!user) throw new ApiError(400, "Reset link is invalid or has expired");

  user.password = req.body.password; // save par khud hash hoga
  user.passwordResetToken = undefined; // link sirf ek baar chalta hai
  user.passwordResetExpires = undefined;
  user.refreshTokens = []; // saare purane logins khatam
  await user.save();

  clearRefreshCookie(res);
  res.status(200).json(new ApiResponse(200, "Password updated. Please log in with your new password"));
});