import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Elements } from "@stripe/react-stripe-js";
import { Loader2, Mail, User } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import FormField from "../components/ui/FormField.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import OrderSummary from "../components/checkout/OrderSummary.jsx";
import PaymentForm from "../components/checkout/PaymentForm.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import useIdempotencyKey from "../hooks/useIdempotencyKey.js";
import { getEventById } from "../services/event.service.js";
import { createBooking, startPayment, verifyPayment } from "../services/booking.service.js";
import { stripePromise } from "../lib/stripe.js";
import { fieldErrorsFromApi, rules, validate } from "../utils/validators.js";

export default function Checkout() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const idem = useIdempotencyKey();

  const eventId = params.get("event");
  const ticketId = params.get("ticket");
  const quantity = Math.min(Math.max(parseInt(params.get("qty"), 10) || 1, 1), 10);

  const [event, setEvent] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [values, setValues] = useState({ name: user?.name || "", email: user?.email || "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [booking, setBooking] = useState(null); // paid: booking ban chuki
  const [payment, setPayment] = useState(null); // { clientSecret, amount }

  useEffect(() => {
    if (!eventId || !ticketId) return setLoadError("Missing event or ticket. Please choose again.");
    getEventById(eventId)
      .then(setEvent)
      .catch((err) => setLoadError(err.message));
  }, [eventId, ticketId]);

  const ticket = useMemo(() => event?.tickets.find((t) => t._id === ticketId), [event, ticketId]);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: "" }));
  };

  const goToConfirmation = (id) => navigate(`/booking/${id}/confirmation`, { replace: true });

  const submitDetails = async (e) => {
    e.preventDefault();
    setFormError("");
    const found = validate({ name: rules.name, email: rules.email }, values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const created = await createBooking({
        eventId,
        ticketId,
        quantity,
        attendee: { name: values.name.trim(), email: values.email.trim() },
        idempotencyKey: idem.key, // double-click par wahi booking
      });

      if (created.status === "confirmed") return goToConfirmation(created._id); // free event

      const pay = await startPayment(created._id);
      setBooking(created);
      setPayment(pay);
    } catch (err) {
      const fieldErrors = fieldErrorsFromApi(err);
      // Server ki field ghaltiyan "attendee.name" jaisi aati hain
      const mapped = {};
      Object.entries(fieldErrors).forEach(([k, v]) => (mapped[k.replace("attendee.", "")] = v));
      setErrors(mapped);
      if (!Object.keys(mapped).length) setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Stripe se payment ke baad: server Stripe se poochh kar faisla karta hai
  const handlePaid = async () => {
    const verified = await verifyPayment(booking._id);
    if (verified.status === "confirmed") return goToConfirmation(booking._id);
    throw new Error("Payment is still processing. Check My Bookings in a moment.");
  };

  if (loadError) {
    return (
      <Container className="py-16">
        <ErrorState message={loadError} />
        <div className="mt-6 text-center"><Button to="/events">Browse events</Button></div>
      </Container>
    );
  }

  if (!event) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
        <Loader2 className="animate-spin text-brand-600" size={32} />
      </div>
    );
  }

  if (!ticket) {
    return (
      <Container className="py-16">
        <ErrorState message="This ticket type was not found." />
        <div className="mt-6 text-center"><Button to={`/events/${event._id}`}>Back to event</Button></div>
      </Container>
    );
  }

  const isFree = ticket.price === 0;
  const stripeReady = !!stripePromise;

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Checkout</h1>
      <p className="mt-1 text-slate-600 dark:text-slate-400">
        <Link to={`/events/${event._id}`} className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
          Back to event
        </Link>
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900">
          {!payment ? (
            <form onSubmit={submitDetails} noValidate className="space-y-4">
              <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Attendee details</h2>
              {formError && (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
                  {formError}
                </p>
              )}
              {!isFree && !stripeReady && (
                <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                  Payments are not configured. Add the Stripe publishable key.
                </p>
              )}
              <FormField id="name" label="Full name" icon={User} autoComplete="name"
                value={values.name} onChange={set("name")} error={errors.name} />
              <FormField id="email" label="Email" type="email" icon={Mail} autoComplete="email"
                hint="Your tickets will be linked to this email." value={values.email}
                onChange={set("email")} error={errors.email} />
              <Button type="submit" size="lg" className="w-full" disabled={submitting || (!isFree && !stripeReady)}>
                {submitting ? (
                  <><Loader2 size={18} className="animate-spin" /> Reserving tickets...</>
                ) : isFree ? "Confirm free booking" : "Continue to payment"}
              </Button>
            </form>
          ) : (
            <div>
              <h2 className="mb-4 text-lg font-extrabold text-navy-900 dark:text-white">Payment</h2>
              <p className="mb-5 rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-800 dark:bg-teal-500/10 dark:text-teal-300">
                Your tickets are held for 15 minutes. Reference: <strong>{booking.reference}</strong>
              </p>
              <Elements stripe={stripePromise} options={{ clientSecret: payment.clientSecret }}>
                <PaymentForm amount={payment.amount} onPaid={handlePaid} />
              </Elements>
            </div>
          )}
        </section>

        <OrderSummary event={event} ticket={ticket} quantity={quantity} />
      </div>
    </Container>
  );
}