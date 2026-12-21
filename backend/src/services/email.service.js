import Booking from "../models/Booking.js";
import Event from "../models/Event.js";
import { sendEmail } from "../utils/email.js";
import { notify } from "./notification.service.js";
import { bookingConfirmation, bookingCancelled, welcomeEmail, passwordReset } from "../utils/emailTemplates.js";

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
    const mail = bookingConfirmation(ctx);
    await sendEmail({ to: ctx.booking.attendee.email, ...mail });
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
    const mail = bookingCancelled({ ...ctx, byEvent, refund });
    await sendEmail({ to: booking.attendee.email, ...mail });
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

// Ye error upar bhejta hai: reset ka token fail par saaf hota hai (auth controller mein)
export const sendPasswordResetEmail = async ({ user, link, minutes }) =>
  sendEmail({ to: user.email, ...passwordReset({ user, link, minutes }) });