import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Loader2 } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import { getBooking } from "../services/booking.service.js";
import { formatPrice } from "../utils/format.js";

export default function BookingConfirmation() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getBooking(id).then(setBooking).catch((err) => setError(err.message));
  }, [id]);

  if (error) {
    return <Container className="py-16"><ErrorState message={error} /></Container>;
  }
  if (!booking) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
        <Loader2 className="animate-spin text-brand-600" size={32} />
      </div>
    );
  }

  return (
    <Container className="py-16 text-center">
      <CheckCircle2 size={56} className="mx-auto text-teal-500" aria-hidden="true" />
      <h1 className="mt-4 text-3xl font-extrabold text-navy-900 dark:text-white">Booking {booking.status}</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        {booking.eventTitle} • {booking.quantity} x {booking.ticketName} • {formatPrice(booking.total)}
      </p>
      <p className="mt-1 font-mono text-sm text-slate-500">Reference: {booking.reference}</p>
      <div className="mt-8"><Button to="/events">Browse more events</Button></div>
      <p className="mt-6 text-sm text-slate-500">
        <Link to="/" className="text-brand-600 hover:underline">Home</Link>
      </p>
    </Container>
  );
}