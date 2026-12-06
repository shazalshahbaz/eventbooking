import { expirePendingBookings } from "../services/booking.service.js";

// Har minute expire hui pending bookings saaf karta hai
export const startExpiryJob = () => {
  const run = async () => {
    try {
      const count = await expirePendingBookings();
      if (count > 0) console.log(`Expired ${count} pending booking(s)`);
    } catch (err) {
      console.error("Expiry job failed:", err.message);
    }
  };

  run();
  return setInterval(run, 60 * 1000);
};