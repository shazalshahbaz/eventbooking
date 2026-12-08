import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import notFound from "./middleware/notFound.js";
import errorHandler from "./middleware/errorHandler.js";
import path from "path";
import { stripeWebhook } from "./controllers/payment.controller.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));

// Stripe webhook: RAW body chahiye, isliye express.json() se PEHLE
app.post("/api/webhooks/stripe", express.raw({ type: "application/json" }), stripeWebhook);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
if (env.nodeEnv === "development") app.use(morgan("dev"));

// Uploaded images; nosniff ke saath, sirf images
app.use(
  "/uploads",
  (req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin"); // frontend (5173) dikha sake
    next();
  },
  express.static(path.resolve("uploads"), { index: false, dotfiles: "deny" })
);
app.use("/api", routes);

app.use(notFound);
app.use(errorHandler);

export default app;