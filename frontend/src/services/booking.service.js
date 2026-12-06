import api from "./api.js";

// Backend ka jawab: { success, message, data }. Hum andar wala data wapas dete hain.

export const createBooking = async (payload) => {
  const res = await api.post("/bookings", payload);
  return res.data.data.booking;
};

export const startPayment = async (bookingId) => {
  const res = await api.post(`/bookings/${bookingId}/pay`);
  return res.data.data; // { clientSecret, amount, currency }
};

// Server Stripe se khud status poochta hai; frontend ke kehne par kuch confirm nahi hota
export const verifyPayment = async (bookingId) => {
  const res = await api.post(`/bookings/${bookingId}/verify`);
  return res.data.data.booking;
};

export const cancelBooking = async (bookingId) => {
  const res = await api.post(`/bookings/${bookingId}/cancel`);
  return res.data.data.booking;
};

export const getMyBookings = async () => {
  const res = await api.get("/bookings/my");
  return res.data.data.bookings;
};

export const getBooking = async (bookingId) => {
  const res = await api.get(`/bookings/${bookingId}`);
  return res.data.data.booking;
};