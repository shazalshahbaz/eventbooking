import { Router } from "express";
import { create, myBookings, getOne, cancel } from "../controllers/booking.controller.js";
import { pay, verify } from "../controllers/payment.controller.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { createBookingRules, bookingIdRule } from "../validators/booking.validators.js";

const router = Router();

router.use(protect);

router.post("/", createBookingRules, validate, create);
router.get("/my", myBookings);
router.get("/:id", bookingIdRule, validate, getOne);
router.post("/:id/pay", bookingIdRule, validate, pay);
router.post("/:id/verify", bookingIdRule, validate, verify);
router.post("/:id/cancel", bookingIdRule, validate, cancel);

export default router;