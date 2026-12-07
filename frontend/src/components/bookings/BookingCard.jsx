import { Link } from "react-router-dom";
import { CalendarDays, CreditCard, MapPin, Ticket } from "lucide-react";
import Button from "../ui/Button.jsx";
import StatusBadge from "./StatusBadge.jsx";
import { formatDateTime, formatPrice } from "../../utils/format.js";

export default function BookingCard({ booking, onCancel }) {
  const event = booking.event; // populated object (event delete ho to null)
  const eventPath = event ? `/events/${event._id}` : null;
  const canPay = booking.status === "pending" && booking.total > 0 && new Date(booking.holdExpiresAt) > new Date();
  const canCancel = ["pending", "confirmed"].includes(booking.status);

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-navy-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-navy-900 dark:text-white">
            {eventPath ? (
              <Link to={eventPath} className="hover:text-brand-600 dark:hover:text-brand-400">{booking.eventTitle}</Link>
            ) : (
              booking.eventTitle
            )}
          </h3>
          <p className="mt-1 font-mono text-xs text-slate-500">{booking.reference}</p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      <ul className="mt-4 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
        {event && (
          <>
            <li className="flex items-center gap-2"><CalendarDays size={15} aria-hidden="true" /> {formatDateTime(event.startDate)}</li>
            <li className="flex items-center gap-2"><MapPin size={15} aria-hidden="true" /> {event.venue}, {event.city}</li>
          </>
        )}
        <li className="flex items-center gap-2"><Ticket size={15} aria-hidden="true" /> {booking.quantity} x {booking.ticketName}</li>
      </ul>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-white/10">
        <span className="text-lg font-extrabold text-navy-900 dark:text-white">{formatPrice(booking.total)}</span>
        <div className="flex flex-wrap gap-2">
          <Button to={`/booking/${booking._id}/confirmation`} variant="outline">Details</Button>
          {canPay && (
            <Button to={`/booking/${booking._id}/pay`}>
              <CreditCard size={16} aria-hidden="true" /> Pay now
            </Button>
          )}
          {canCancel && (
            <Button variant="ghost" onClick={() => onCancel(booking)} className="!text-red-600">Cancel</Button>
          )}
        </div>
      </div>
    </article>
  );
}