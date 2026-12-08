import api from "./api.js";

export const getOverview = async () => (await api.get("/organizer/analytics")).data.data;

export const getMyEvents = async (params = {}) => {
  const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v != null));
  return (await api.get("/organizer/events", { params: clean })).data.data;
};

export const setEventStatus = async (id, status) =>
  (await api.patch(`/organizer/events/${id}/status`, { status })).data.data;

export const deleteEvent = async (id) => (await api.delete(`/organizer/events/${id}`)).data;