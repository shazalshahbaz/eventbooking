import api from "./api.js";

export const getSavedIds = async () => (await api.get("/wishlist/ids")).data.data.ids;
export const getSavedEvents = async () => (await api.get("/wishlist")).data.data.events;
export const toggleSaved = async (eventId) => (await api.post(`/wishlist/${eventId}`)).data.data.saved;