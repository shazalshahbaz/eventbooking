import { Router } from "express";
import {
  getEvents,
  getFilterOptions,
  getEventById,
  getRelatedEvents,
} from "../controllers/event.controller.js";

const router = Router();

router.get("/", getEvents);
router.get("/filters", getFilterOptions); // "/:id" se PEHLE hona zaroori hai
router.get("/:id", getEventById);
router.get("/:id/related", getRelatedEvents);

export default router;