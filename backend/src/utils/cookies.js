import { env } from "../config/env.js";

export const REFRESH_COOKIE = "refreshToken";

const baseOptions = () => ({
  httpOnly: true, // JavaScript cookie nahi parh sakti
  secure: env.nodeEnv === "production", // production mein sirf HTTPS
  sameSite: "lax",
  path: "/api/auth", // cookie sirf auth URLs par jati hai
});

export const setRefreshCookie = (res, token) =>
  res.cookie(REFRESH_COOKIE, token, {
    ...baseOptions(),
    maxAge: env.jwtRefreshDays * 24 * 60 * 60 * 1000,
  });

export const clearRefreshCookie = (res) => res.clearCookie(REFRESH_COOKIE, baseOptions());