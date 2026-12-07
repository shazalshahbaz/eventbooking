import { useState } from "react";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { Loader2, Lock } from "lucide-react";
import Button from "../ui/Button.jsx";
import { formatPrice } from "../../utils/format.js";

// Stripe ke <Elements> ke ANDAR chalta hai
export default function PaymentForm({ amount, onPaid }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setError("");
    setSubmitting(true);

    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required", // card ke liye redirect nahi
    });

    if (stripeError) {
      setError(stripeError.message || "Payment failed. Please try another card.");
      setSubmitting(false);
      return;
    }

    // Stripe ka jawab sirf ishara hai. Asli faisla /verify mein server karta hai.
    try {
      await onPaid(paymentIntent?.status);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <PaymentElement />
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={!stripe || submitting}>
        {submitting ? (
          <><Loader2 size={18} className="animate-spin" /> Processing...</>
        ) : (
          <><Lock size={16} aria-hidden="true" /> Pay {formatPrice(amount)}</>
        )}
      </Button>
      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        Test mode: use card 4242 4242 4242 4242, any future date, any CVC.
      </p>
    </form>
  );
}