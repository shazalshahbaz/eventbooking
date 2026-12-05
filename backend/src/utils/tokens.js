import crypto from "crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const signAccessToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpires,
  });

// jti = har token ki apni unique ID, taake do tokens kabhi bilkul same na banein
export const signRefreshToken = (user) =>
  jwt.sign({ sub: user._id.toString(), jti: crypto.randomUUID() }, env.jwtRefreshSecret, {
    expiresIn: `${env.jwtRefreshDays}d`,
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtAccessSecret, { algorithms: ["HS256"] });

export const verifyRefreshToken = (token) =>
  jwt.verify(token, env.jwtRefreshSecret, { algorithms: ["HS256"] });

// Database mein token ka sha256 hash rakhte hain
export const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");