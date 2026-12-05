import Stripe from "stripe";
import { env } from "./env.js";

// Key na ho to null: server phir bhi chalega, payment phase mein kaam aayega
export const stripe = env.stripeSecretKey ? new Stripe(env.stripeSecretKey) : null;