import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, CheckCircle2, Clock, Loader2, MapPin, XCircle } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import StatusBadge from "../components/bookings/StatusBadge.jsx";
import { getBooking } from "../services/booking.service.js";
import { formatDateTime, formatPrice } from "../utils/format.js";

const headline = {
  confirmed: { icon: CheckCircle2, color: "text-teal-500", title: "Booking confirmed!", text: "Your tickets are booked. Keep your reference handy." },
  pending: { icon: Clock, color: "text-amber-500", title: "Awaiting payment", text: "Complete payment to confirm your tickets." },
  cancelled: { icon: XCircle, color: "text-slate-400", title: "Booking cancelled", text: "This booking was cancelled." },
  expired: { icon: XCircle, color: "text-red-400", title: "Booking expired", text: "The ticket hold ran out. Please book again." },
};

export default function BookingConfirmation() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getBooking(id).then(setBooking).catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return (
      <Container className="py-16">
        <ErrorState message={error} />
        <div className="mt-6 text-center"><Button to="/my-bookings">My bookings</Button></div>
      </Container>
    );
  }
  if (!booking) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
        <Loader2 className="animate-spin text-brand-600" size={32} />
      </div>
    );
  }

  const h = headline[booking.status] || headline.pending;
  const Icon = h.icon;
  const event = booking.event;
  const canPay = booking.status === "pending" && booking.total > 0 && new Date(booking.holdExpiresAt) > new Date();

  return (
    <Container className="py-12">
      <div className="mx-auto max-w-xl text-center">
        <Icon size={56} className={`mx-auto ${h.color}`} aria-hidden="true" />
        <h1 className="mt-4 text-3xl font-extrabold text-navy-900 dark:text-white">{h.title}</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">{h.text}</p>
        {booking.status === "confirmed" && (
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            A confirmation email is on its way to {booking.attendee.email}.
          </p>
        )}
      </div>

      <section className="mx-auto mt-8 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-navy-900 dark:text-white">{booking.eventTitle}</h2>
            <p className="mt-1 font-mono text-sm text-slate-500">Ref: {booking.reference}</p>
          </div>
          <StatusBadge status={booking.status} />
        </div>

        {event && (
          <ul className="mt-4 space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
            <li className="flex items-center gap-2"><CalendarDays size={15} aria-hidden="true" /> {formatDateTime(event.startDate)}</li>
            <li className="flex items-center gap-2"><MapPin size={15} aria-hidden="true" /> {event.venue}, {event.city}</li>
          </ul>
        )}

        <dl className="mt-5 space-y-3 border-t border-slate-200 pt-5 text-sm dark:border-white/10">
          <div className="flex justify-between">
            <dt className="text-slate-600 dark:text-slate-400">{booking.ticketName} x {booking.quantity}</dt>
            <dd className="font-semibold text-navy-900 dark:text-white">{formatPrice(booking.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600 dark:text-slate-400">Attendee</dt>
            <dd className="text-right font-semibold text-navy-900 dark:text-white">
              {booking.attendee.name}<br />
              <span className="text-xs font-normal text-slate-500">{booking.attendee.email}</span>
            </dd>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-3 text-base dark:border-white/10">
            <dt className="font-bold text-navy-900 dark:text-white">Total</dt>
            <dd className="text-xl font-extrabold text-navy-900 dark:text-white">{formatPrice(booking.total)}</dd>
          </div>
          {booking.payment?.status === "refunded" && (
            <p className="text-sm font-semibold text-teal-600 dark:text-teal-300">Payment refunded</p>
          )}
        </dl>
      </section>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {canPay && <Button to={`/booking/${booking._id}/pay`}>Pay now</Button>}
        <Button to="/my-bookings" variant="outline">My bookings</Button>
        <Button to="/events" variant="ghost">Browse events</Button>
      </div>
      <p className="mt-6 text-center text-sm text-slate-500">
        <Link to="/" className="text-brand-600 hover:underline">Home</Link>
      </p>
    </Container>
  );
}