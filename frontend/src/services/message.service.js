import api from "./api.js";

export const startConversation = async (eventId, text) =>
  (await api.post("/conversations", { eventId, text })).data.data.conversation;
export const getConversations = async () => (await api.get("/conversations")).data.data.conversations;
export const getMessages = async (id) => (await api.get(`/conversations/${id}/messages`)).data.data;
export const sendMessage = async (id, text) => (await api.post(`/conversations/${id}/messages`, { text })).data.data.message;
export const getUnreadCount = async () => (await api.get("/conversations/unread-count")).data.data.unread;