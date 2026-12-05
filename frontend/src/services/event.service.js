import api from "./api.js";

// Backend ka jawab: { success, message, data: {...} }
// Hum sirf andar wala "data" wapas dete hain.

export const getEvents = async (params = {}) => {
  // Khali values hata dete hain, taake URL saaf rahe
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v != null)
  );
  const res = await api.get("/events", { params: clean });
  return res.data.data; // { events, pagination }
};

export const getFilterOptions = async () => {
  const res = await api.get("/events/filters");
  return res.data.data; // { cities, categories, price }
};

export const getEventById = async (id) => {
  const res = await api.get(`/events/${id}`);
  return res.data.data.event;
};

export const getRelatedEvents = async (id) => {
  const res = await api.get(`/events/${id}/related`);
  return res.data.data.events;
};