import { Router } from "express";
import healthRoutes from "./health.routes.js";
import reviewRoutes from "./review.routes.js";
import eventRoutes from "./events.routes.js";
import authRoutes from "./auth.routes.js";
import userRoutes from "./user.routes.js";
import bookingRoutes from "./booking.routes.js";
import organizerRoutes from "./organizer.routes.js";
import categoryRoutes from "./category.routes.js";
import wishlistRoutes from "./wishlist.routes.js";
import emailPreviewRoutes from "./emailPreview.routes.js";
import adminRoutes from "./admin.routes.js";
import conversationRoutes from "./conversation.routes.js";
import notificationRoutes from "./notification.routes.js";

const router = Router();

router.use("/health", healthRoutes);
router.use("/", reviewRoutes); // "/events/:id/reviews" ke liye eventRoutes se PEHLE
router.use("/events", eventRoutes);
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/bookings", bookingRoutes);
router.use("/organizer", organizerRoutes);
router.use("/categories", categoryRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/notifications", notificationRoutes);
router.use("/conversations", conversationRoutes);
router.use("/admin/email-preview", emailPreviewRoutes); // adminRoutes se pehle
router.use("/admin", adminRoutes);

export default router;