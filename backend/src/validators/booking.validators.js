import { body, param } from "express-validator";

export const createBookingRules = [
  body("eventId").isMongoId().withMessage("Invalid event"),
  body("ticketId").isMongoId().withMessage("Invalid ticket type"),
  body("quantity").isInt({ min: 1, max: 10 }).withMessage("Quantity must be between 1 and 10").toInt(),
  body("attendee.name")
    .isString().withMessage("Attendee name is required")
    .trim()
    .isLength({ min: 2, max: 60 }).withMessage("Name must be 2 to 60 characters"),
  body("attendee.email")
    .isString().withMessage("Attendee email is required")
    .trim()
    .toLowerCase()
    .isEmail().withMessage("Enter a valid email address"),
  body("idempotencyKey")
    .isString().withMessage("Idempotency key is required")
    .isLength({ min: 16, max: 100 }).withMessage("Invalid idempotency key"),
];

export const bookingIdRule = [param("id").isMongoId().withMessage("Invalid booking id")];