import api from "./api.js";

const clean = (p) => Object.fromEntries(Object.entries(p).filter(([, v]) => v !== "" && v != null));
const get = async (url, params = {}) => (await api.get(url, { params: clean(params) })).data.data;

export const getAdminStats = () => get("/admin/stats");

export const getUsers = (p) => get("/admin/users", p);
export const setUserRole = async (id, role) =>
  (await api.patch(`/admin/users/${id}/role`, { role })).data.data.user;
export const setUserStatus = async (id, status, reason = "") =>
  (await api.patch(`/admin/users/${id}/status`, { status, reason })).data.data.user;

export const getOrganizers = (p) => get("/admin/organizers", p);
export const setOrganizerVerified = async (id, verified) =>
  (await api.patch(`/admin/organizers/${id}/verify`, { verified })).data.data.user;

export const getAdminEvents = (p) => get("/admin/events", p);
export const approveEvent = async (id) => (await api.post(`/admin/events/${id}/approve`)).data.data;
export const rejectEvent = async (id, reason) => (await api.post(`/admin/events/${id}/reject`, { reason })).data.data;
export const takedownEvent = async (id, reason) => (await api.post(`/admin/events/${id}/takedown`, { reason })).data.data;

export const getAdminBookings = (p) => get("/admin/bookings", p);
export const adminCancelBooking = async (id, reason = "") =>
  (await api.post(`/admin/bookings/${id}/cancel`, { reason })).data.data.booking;

export const getPaymentOverview = () => get("/admin/payments");
export const getRevenue = (days = 30) => get("/admin/analytics/revenue", { days });
export const getAuditLogs = (p) => get("/admin/audit-logs", p);

export const getAdminCategories = () => get("/admin/categories");
export const updateCategory = async (id, changes) =>
  (await api.patch(`/admin/categories/${id}`, changes)).data.data.category;

// CSV: token ke saath blob, phir browser download
export const downloadExport = async (name) => {
  const res = await api.get(`/admin/exports/${name}`, { responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${name}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};