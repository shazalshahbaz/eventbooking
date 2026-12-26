import api from "./api.js";

export const updatePreferences = async (emailNotifications) =>
  (await api.patch("/users/me/preferences", { emailNotifications })).data.data.user;