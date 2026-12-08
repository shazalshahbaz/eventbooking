import { Router } from "express";
import {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  setStatus,
  deleteEvent,
} from "../controllers/organizerEvent.controller.js";
import { protect, authorize } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import {
  idRule,
  listRules,
  createEventRules,
  updateEventRules,
  statusRules,
} from "../validators/organizer.validators.js";

const router = Router();

// Is file ke sab routes: login + organizer ya admin
router.use(protect, authorize("organizer", "admin"));

router.get("/events", listRules, validate, listEvents);
router.post("/events", createEventRules, validate, createEvent);
router.get("/events/:id", idRule, validate, getEvent);
router.patch("/events/:id", idRule, updateEventRules, validate, updateEvent);
router.patch("/events/:id/status", idRule, statusRules, validate, setStatus);
router.delete("/events/:id", idRule, validate, deleteEvent);

export default router;