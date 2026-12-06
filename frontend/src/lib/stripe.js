import { loadStripe } from "@stripe/stripe-js";

const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

// Ek hi baar load hota hai. Key na ho to null (free events phir bhi chalenge)
export const stripePromise = key && key.startsWith("pk_") ? loadStripe(key) : null;
export const stripeConfigured = !!stripePromise;