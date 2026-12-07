import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Elements } from "@stripe/react-stripe-js";
import { Loader2 } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import PaymentForm from "../components/checkout/PaymentForm.jsx";
import { getBooking, startPayment, verifyPayment } from "../services/booking.service.js";
import { stripePromise } from "../lib/stripe.js";

export default function PayBooking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const b = await getBooking(id);
        if (b.status !== "pending") return navigate(`/booking/${id}/confirmation`, { replace: true });
        const p = await startPayment(id);
        if (!ignore) {
          setBooking(b);
          setPayment(p);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    })();
    return () => {
      ignore = true;
    };
  }, [id, navigate]);

  const handlePaid = async () => {
    const verified = await verifyPayment(id);
    if (verified.status === "confirmed") return navigate(`/booking/${id}/confirmation`, { replace: true });
    throw new Error("Payment is still processing. Check My bookings in a moment.");
  };

  if (error) {
    return (
      <Container className="py-16">
        <ErrorState message={error} />
        <div className="mt-6 text-center"><Button to="/my-bookings">My bookings</Button></div>
      </Container>
    );
  }
  if (!payment || !stripePromise) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
        <Loader2 className="animate-spin text-brand-600" size={32} />
      </div>
    );
  }

  return (
    <Container className="py-10">
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900">
        <h1 className="text-xl font-extrabold text-navy-900 dark:text-white">Complete payment</h1>
        <p className="mb-5 mt-1 text-sm text-slate-600 dark:text-slate-400">
          {booking.eventTitle} • Ref <strong>{booking.reference}</strong>
        </p>
        <Elements stripe={stripePromise} options={{ clientSecret: payment.clientSecret }}>
          <PaymentForm amount={payment.amount} onPaid={handlePaid} />
        </Elements>
      </div>
    </Container>
  );
}