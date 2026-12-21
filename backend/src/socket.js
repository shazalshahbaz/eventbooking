import { Server } from "socket.io";
import User from "./models/User.js";
import { env } from "./config/env.js";
import { verifyAccessToken } from "./utils/tokens.js";

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: env.clientUrl, credentials: true },
  });

  // Har connection se pehle token verify
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("Unauthorized"));
      const payload = verifyAccessToken(token);
      const user = await User.findById(payload.sub).select("status role");
      if (!user || user.status === "suspended") return next(new Error("Unauthorized"));
      socket.data.userId = String(user._id);
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.data.userId}`); // sirf apna private room
  });

  return io;
};

// Kisi ek user ko live push
export const emitToUser = (userId, event, payload) => {
  if (io) io.to(`user:${userId}`).emit(event, payload);
};