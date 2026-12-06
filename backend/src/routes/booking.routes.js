import { Router } from "express";
import { create, myBookings, getOne, cancel } from "../controllers/booking.controller.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { createBookingRules, bookingIdRule } from "../validators/booking.validators.js";

const router = Router();

router.use(protect); // sab routes ke liye login zaroori

router.post("/", createBookingRules, validate, create);
router.get("/my", myBookings); // "/:id" se PEHLE
router.get("/:id", bookingIdRule, validate, getOne);
router.post("/:id/cancel", bookingIdRule, validate, cancel);

export default router;