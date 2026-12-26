import Booking from "../models/Booking.js";
import Event from "../models/Event.js";
import User from "../models/User.js";
import { sendEmail } from "../utils/email.js";
import { bookingConfirmation, bookingCancelled, welcomeEmail, passwordReset } from "../utils/emailTemplates.js";
import { notify } from "./notification.service.js";

const EVENT_FIELDS = "title venue city startDate endDate";

const loadContext = async (bookingId) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) return null;
  const event = (await Event.findById(booking.event).select(EVENT_FIELDS)) || {
    title: booking.eventTitle,
    venue: "",
    city: "",
  };
  return { booking, event };
};

const wantsEmail = async (userId) => {
  const u = await User.findById(userId).select("preferences");
  return u?.preferences?.emailNotifications !== false;
};

// Booking confirm hone par: ek hi baar (atomic claim), fail ho to claim wapas
export const sendBookingConfirmation = async (bookingId) => {
  let claimed = false;
  try {
    const claim = await Booking.findOneAndUpdate(
      { _id: bookingId, status: "confirmed", confirmationEmailSentAt: { $exists: false } },
      { $set: { confirmationEmailSentAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!claim) return; // pehle hi ja chuki, ya confirmed nahi
    claimed = true;

    const ctx = await loadContext(bookingId);
    if (!ctx) return;

    await notify(ctx.booking.user, {
      type: "booking.confirmed",
      title: "Booking confirmed",
      body: `${ctx.booking.quantity} x ${ctx.booking.ticketName} for ${ctx.event.title}`,
      link: `/booking/${ctx.booking._id}/confirmation`,
    });

    if (!(await wantsEmail(ctx.booking.user))) return;
    await sendEmail({ to: ctx.booking.attendee.email, ...bookingConfirmation(ctx) });
  } catch (err) {
    console.error("Booking confirmation email failed:", err.message);
    if (claimed) {
      await Booking.updateOne({ _id: bookingId }, { $unset: { confirmationEmailSentAt: "" } }).catch(() => {});
    }
  }
};

// Cancel (customer/admin/event): refund ki halat ke saath
export const sendBookingCancelled = async (bookingId, { byEvent = false } = {}) => {
  try {
    const ctx = await loadContext(bookingId);
    if (!ctx || ctx.booking.status !== "cancelled") return;

    const { booking } = ctx;
    const pay = booking.payment?.status;
    let refund = "none";
    if (booking.total > 0) {
      if (pay === "refunded") refund = "refunded";
      else if (pay === "refund_failed" || pay === "succeeded") refund = "pending";
    }

    await notify(booking.user, {
      type: byEvent ? "event.cancelled" : "booking.cancelled",
      title: byEvent ? "Event cancelled" : "Booking cancelled",
      body: `${booking.eventTitle}${refund === "refunded" ? " - payment refunded" : ""}`,
      link: "/my-bookings",
    });

    if (!(await wantsEmail(booking.user))) return;
    await sendEmail({ to: booking.attendee.email, ...bookingCancelled({ ...ctx, byEvent, refund }) });
  } catch (err) {
    console.error("Cancellation email failed:", err.message);
  }
};

export const sendWelcomeEmail = async (user) => {
  try {
    await sendEmail({ to: user.email, ...welcomeEmail({ user }) });
  } catch (err) {
    console.error("Welcome email failed:", err.message);
  }
};

// Security email hai: preference se nahi rukti. Error upar jata hai (reset token saaf hota hai)
export const sendPasswordResetEmail = async ({ user, link, minutes }) =>
  sendEmail({ to: user.email, ...passwordReset({ user, link, minutes }) });