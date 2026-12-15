import { env } from "../config/env.js";

const BRAND = "#7c3aed";
const NAVY = "#0f1840";
const TZ = process.env.EMAIL_TIMEZONE || "Asia/Karachi";

const appUrl = () => env.clientUrl.replace(/\/+$/, "");

// User ka text HTML mein jaane se pehle escape
export const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const money = (n) => (Number(n) === 0 ? "Free" : `Rs ${Number(n).toLocaleString("en-US")}`);

const when = (d) =>
  new Date(d).toLocaleString("en-GB", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const where = (event) => [event?.venue, event?.city].filter(Boolean).join(", ");

// ---------- Layout ----------
const layout = ({ title, preheader = "", body }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f8f7ff;font-family:Arial,Helvetica,sans-serif;color:#334155;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f7ff;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="padding:0 0 16px;font-size:22px;font-weight:800;color:${NAVY};">Eventify</td></tr>
<tr><td style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
<div style="height:6px;background:linear-gradient(90deg,${BRAND},#14b8a6);"></div>
<div style="padding:28px;">${body}</div>
</td></tr>
<tr><td style="padding:16px 8px;font-size:12px;line-height:18px;color:#94a3b8;text-align:center;">
You received this email because of activity on your Eventify account.<br>&copy; ${new Date().getFullYear()} Eventify
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

const h1 = (t) => `<h1 style="margin:0 0 12px;font-size:24px;line-height:30px;color:${NAVY};">${esc(t)}</h1>`;
const p = (t) => `<p style="margin:0 0 14px;font-size:15px;line-height:24px;">${esc(t)}</p>`;

const button = (url, label) =>
  `<p style="margin:20px 0;"><a href="${esc(url)}" style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;padding:12px 22px;border-radius:10px;">${esc(label)}</a></p>`;

const linkLine = (url, label) =>
  `<p style="margin:0 0 8px;font-size:14px;"><a href="${esc(url)}" style="color:${BRAND};font-weight:600;">${esc(label)}</a></p>`;

const details = (rows) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;border:1px solid #e2e8f0;border-radius:12px;">${rows
    .filter(([, v]) => v)
    .map(
      ([k, v], i) =>
        `<tr><td style="padding:10px 14px;font-size:13px;color:#64748b;width:34%;vertical-align:top;${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(k)}</td><td style="padding:10px 14px;font-size:14px;font-weight:600;color:${NAVY};vertical-align:top;${i ? "border-top:1px solid #e2e8f0;" : ""}">${esc(v)}</td></tr>`
    )
    .join("")}</table>`;

const note = (t, color = "#fef3c7", text = "#92400e") =>
  `<p style="margin:16px 0;padding:12px 14px;border-radius:10px;background:${color};color:${text};font-size:14px;line-height:22px;">${esc(t)}</p>`;

const textOf = (lines) => lines.filter((l) => l !== null && l !== undefined).join("\n");

// ---------- Calendar ----------
const icsDate = (d) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsEsc = (s) =>
  String(s ?? "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

export const buildIcs = (event, booking) =>
  [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Eventify//Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${booking.reference}@eventify`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(event.startDate)}`,
    `DTEND:${icsDate(event.endDate || event.startDate)}`,
    `SUMMARY:${icsEsc(event.title)}`,
    `LOCATION:${icsEsc(where(event))}`,
    `DESCRIPTION:${icsEsc(`Booking ${booking.reference} - ${booking.quantity} x ${booking.ticketName}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

const googleCalendarUrl = (event) => {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${icsDate(event.startDate)}/${icsDate(event.endDate || event.startDate)}`,
    location: where(event),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

// ---------- Templates ----------
export const bookingConfirmation = ({ booking, event }) => {
  const url = `${appUrl()}/booking/${booking._id}/confirmation`;
  const name = booking.attendee.name;
  const rows = [
    ["Event", event.title],
    ["When", when(event.startDate)],
    ["Where", where(event)],
    ["Tickets", `${booking.quantity} x ${booking.ticketName}`],
    ["Total", money(booking.total)],
    ["Reference", booking.reference],
  ];

  const html = layout({
    title: "Booking confirmed",
    preheader: `Your tickets for ${event.title} are confirmed`,
    body:
      h1("You're going!") +
      p(`Hi ${name}, your booking is confirmed. Keep this email handy, you may be asked for your reference at the entrance.`) +
      details(rows) +
      button(url, "View my booking") +
      linkLine(googleCalendarUrl(event), "Add to Google Calendar") +
      p("A calendar file is attached to this email too."),
  });

  const text = textOf([
    `Hi ${name},`,
    "",
    "Your booking is confirmed.",
    "",
    ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    "",
    `View your booking: ${url}`,
    `Add to Google Calendar: ${googleCalendarUrl(event)}`,
  ]);

  return {
    subject: `Your tickets for ${event.title}`,
    html,
    text,
    attachments: [
      {
        filename: "event.ics",
        content: buildIcs(event, booking),
        contentType: "text/calendar; charset=utf-8; method=PUBLISH",
      },
    ],
  };
};

// refund: "refunded" | "pending" | "none"
export const bookingCancelled = ({ booking, event, byEvent = false, refund = "none" }) => {
  const url = `${appUrl()}/my-bookings`;
  const name = booking.attendee.name;
  const title = event?.title || booking.eventTitle;

  const intro = byEvent
    ? `We're sorry, the organizer has cancelled "${title}".`
    : `Your booking for "${title}" has been cancelled.`;

  const refundText =
    refund === "refunded"
      ? `Your payment of ${money(booking.total)} has been refunded. It can take a few business days to appear on your statement.`
      : refund === "pending"
      ? "Your refund is being processed. We'll make sure it reaches you. If it is not on your statement in a few days, please contact support with your reference."
      : "";

  const rows = [
    ["Event", title],
    ["When", event?.startDate ? when(event.startDate) : ""],
    ["Tickets", `${booking.quantity} x ${booking.ticketName}`],
    ["Reference", booking.reference],
  ];

  const html = layout({
    title: byEvent ? "Event cancelled" : "Booking cancelled",
    preheader: intro,
    body:
      h1(byEvent ? "Event cancelled" : "Booking cancelled") +
      p(`Hi ${name},`) +
      p(intro) +
      details(rows) +
      (refundText ? note(refundText, "#ecfdf5", "#065f46") : "") +
      button(url, "My bookings"),
  });

  const text = textOf([
    `Hi ${name},`,
    "",
    intro,
    "",
    ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    refundText ? `\n${refundText}` : null,
    "",
    `My bookings: ${url}`,
  ]);

  return { subject: byEvent ? `Event cancelled: ${title}` : `Booking cancelled: ${title}`, html, text };
};

export const welcomeEmail = ({ user }) => {
  const isOrganizer = user.role === "organizer";
  const url = isOrganizer ? `${appUrl()}/organizer` : `${appUrl()}/events`;
  const html = layout({
    title: "Welcome to Eventify",
    preheader: "Your account is ready",
    body:
      h1(`Welcome, ${user.name}!`) +
      p(
        isOrganizer
          ? "Your organizer account is ready. Create your first event, add tickets and submit it for review."
          : "Your account is ready. Discover events, save the ones you like and book tickets in a few clicks."
      ) +
      button(url, isOrganizer ? "Open organizer dashboard" : "Browse events"),
  });
  const text = textOf([`Welcome, ${user.name}!`, "", "Your Eventify account is ready.", "", url]);
  return { subject: "Welcome to Eventify", html, text };
};

export const passwordReset = ({ user, link, minutes }) => {
  const html = layout({
    title: "Reset your password",
    preheader: `This link works for ${minutes} minutes`,
    body:
      h1("Reset your password") +
      p(`Hi ${user.name}, we received a request to reset your password. The link below works for ${minutes} minutes and only once.`) +
      button(link, "Choose a new password") +
      note("If you did not ask for this, you can ignore this email. Your password stays the same.", "#f1f5f9", "#475569"),
  });
  const text = textOf([
    `Hi ${user.name},`,
    "",
    `Reset your password using this link (valid for ${minutes} minutes, one use):`,
    link,
    "",
    "If you did not ask for this, you can ignore this email.",
  ]);
  return { subject: "Reset your Eventify password", html, text };
};

// ---------- Admin preview ke sample data ----------
export const previewTemplate = (name) => {
  const start = new Date(Date.now() + 14 * 86400000);
  const event = {
    title: "Lahore Tech Summit 2027",
    venue: "Expo Centre",
    city: "Lahore",
    startDate: start,
    endDate: new Date(start.getTime() + 3 * 3600000),
  };
  const booking = {
    _id: "000000000000000000000000",
    reference: "EVT-1A2B3C4D",
    quantity: 2,
    ticketName: "Standard",
    total: 5000,
    eventTitle: event.title,
    attendee: { name: "Ali Khan", email: "ali@example.com" },
  };
  const user = { name: "Ali Khan", role: "customer" };

  const map = {
    confirmation: () => bookingConfirmation({ booking, event }),
    cancelled: () => bookingCancelled({ booking, event, refund: "refunded" }),
    "event-cancelled": () => bookingCancelled({ booking, event, byEvent: true, refund: "refunded" }),
    welcome: () => welcomeEmail({ user }),
    organizer: () => welcomeEmail({ user: { ...user, role: "organizer" } }),
    reset: () => passwordReset({ user, link: `${appUrl()}/reset-password/sample-token`, minutes: 15 }),
  };
  return map[name] ? map[name]() : null;
};