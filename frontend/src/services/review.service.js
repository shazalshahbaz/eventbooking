import api from "./api.js";

export const getReviews = async (eventId) => (await api.get(`/events/${eventId}/reviews`)).data.data;
export const getMyReviewStatus = async (eventId) => (await api.get(`/events/${eventId}/reviews/me`)).data.data;
export const saveReview = async (eventId, payload) =>
  (await api.put(`/events/${eventId}/reviews`, payload)).data.data.review;
export const deleteMyReview = async (eventId) => (await api.delete(`/events/${eventId}/reviews`)).data;
export const replyToReview = async (id, text) => (await api.post(`/reviews/${id}/reply`, { text })).data.data.review;