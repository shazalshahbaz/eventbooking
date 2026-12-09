import { Router } from "express";
import {
  listEvents, getEvent, createEvent, updateEvent, setStatus, deleteEvent, getRefunds, retryRefunds,
} from "../controllers/organizerEvent.controller.js";
import {
  uploadImage, deleteImage, overview, eventAnalytics, listAttendees, checkIn, exportAttendees,
} from "../controllers/organizerData.controller.js";
import { protect, authorize } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { receiveImage } from "../middleware/upload.js";
import {
  idRule, listRules, createEventRules, updateEventRules, statusRules,
} from "../validators/organizer.validators.js";

const router = Router();

router.use(protect, authorize("organizer", "admin"));

router.get("/analytics", overview);

router.get("/events", listRules, validate, listEvents);
router.post("/events", createEventRules, validate, createEvent);
router.get("/events/:id", idRule, validate, getEvent);
router.patch("/events/:id", idRule, updateEventRules, validate, updateEvent);
router.patch("/events/:id/status", idRule, statusRules, validate, setStatus);
router.delete("/events/:id", idRule, validate, deleteEvent);

router.get("/events/:id/refunds", idRule, validate, getRefunds);
router.post("/events/:id/refunds/retry", idRule, validate, retryRefunds);

router.post("/events/:id/image", idRule, validate, receiveImage, uploadImage);
router.delete("/events/:id/image", idRule, validate, deleteImage);

router.get("/events/:id/analytics", idRule, validate, eventAnalytics);
router.get("/events/:id/attendees/export", idRule, validate, exportAttendees);
router.get("/events/:id/attendees", idRule, validate, listAttendees);
router.patch("/events/:id/attendees/:bookingId/checkin", idRule, validate, checkIn);

export default router;