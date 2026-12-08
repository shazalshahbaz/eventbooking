import { Router } from "express";
import healthRoutes from "./health.routes.js";
import eventRoutes from "./events.routes.js";
import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import bookingRoutes from "./booking.routes.js";
import organizerRoutes from "./organizer.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/events", eventRoutes);
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/bookings", bookingRoutes);
router.use("/organizer", organizerRoutes);

export default router;