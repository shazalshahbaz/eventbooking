import api from "./api.js";

const clean = (p) => Object.fromEntries(Object.entries(p).filter(([, v]) => v !== "" && v != null));

export const getAdminStats = async () => (await api.get("/admin/stats")).data.data;

export const getUsers = async (params = {}) =>
  (await api.get("/admin/users", { params: clean(params) })).data.data;

export const setUserRole = async (id, role) =>
  (await api.patch(`/admin/users/${id}/role`, { role })).data.data.user;

export const setUserStatus = async (id, status, reason = "") =>
  (await api.patch(`/admin/users/${id}/status`, { status, reason })).data.data.user;

export const getOrganizers = async (params = {}) =>
  (await api.get("/admin/organizers", { params: clean(params) })).data.data;

export const setOrganizerVerified = async (id, verified) =>
  (await api.patch(`/admin/organizers/${id}/verify`, { verified })).data.data.user;