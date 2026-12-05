import { Router } from "express";
import healthRoutes from "./health.routes.js";

const router = Router();

router.use("/health", healthRoutes);
// Aage ke phases: router.use("/auth", authRoutes); router.use("/events", eventRoutes); ...

export default router;