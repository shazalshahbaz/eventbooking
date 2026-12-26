import api from "./api.js";

export const getNotifications = async () => (await api.get("/notifications")).data.data;
export const markNotificationRead = async (id) => api.patch(`/notifications/${id}/read`);
export const markAllNotificationsRead = async () => api.post("/notifications/read-all");