import Notification from "../models/Notification.js";
import { emitToUser } from "../socket.js";

// Fail ho to asli kaam na rukay
export const notify = async (userId, { type, title, body = "", link = "" }) => {
  try {
    const n = await Notification.create({ user: userId, type, title, body, link });
    emitToUser(userId, "notification", n.toJSON());
  } catch (err) {
    console.error("Notification failed:", err.message);
  }
};

export const notifyMany = async (userIds, payload) => {
  await Promise.all([...new Set(userIds.map(String))].map((id) => notify(id, payload)));
};