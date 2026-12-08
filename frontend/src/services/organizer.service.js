import api from "./api.js";

const clean = (params) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== "" && v != null));

export const getOverview = async () => (await api.get("/organizer/analytics")).data.data;

export const getMyEvents = async (params = {}) =>
  (await api.get("/organizer/events", { params: clean(params) })).data.data;

export const setEventStatus = async (id, status) =>
  (await api.patch(`/organizer/events/${id}/status`, { status })).data.data;

export const deleteEvent = async (id) => (await api.delete(`/organizer/events/${id}`)).data;

export const getOwnEvent = async (id) => (await api.get(`/organizer/events/${id}`)).data.data.event;

export const createOwnEvent = async (payload) =>
  (await api.post("/organizer/events", payload)).data.data.event;

export const updateOwnEvent = async (id, payload) =>
  (await api.patch(`/organizer/events/${id}`, payload)).data.data.event;

export const uploadBanner = async (id, file) => {
  const form = new FormData();
  form.append("image", file);
  const res = await api.post(`/organizer/events/${id}/image`, form, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 30000,
  });
  return res.data.data.bannerUrl;
};

export const removeBanner = async (id) => (await api.delete(`/organizer/events/${id}/image`)).data;

export const getEventAnalytics = async (id) =>
  (await api.get(`/organizer/events/${id}/analytics`)).data.data;

export const getAttendees = async (id, params = {}) =>
  (await api.get(`/organizer/events/${id}/attendees`, { params: clean(params) })).data.data;

export const setCheckIn = async (id, bookingId, checkedIn) =>
  (await api.patch(`/organizer/events/${id}/attendees/${bookingId}/checkin`, { checkedIn })).data.data;

// CSV: token ke saath blob mangwa kar browser se download karwate hain
export const downloadAttendeesCsv = async (id) => {
  const res = await api.get(`/organizer/events/${id}/attendees/export`, { responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = `attendees-${id}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};