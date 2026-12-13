import { Router } from "express";
import { body } from "express-validator";
import { protect, authorize } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import {
  listReviews, myReviewStatus, saveReview, deleteOwn, replyToReview, adminDelete,
} from "../controllers/review.controller.js";

const router = Router();

const reviewRules = [
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be 1 to 5").toInt(),
  body("comment").optional({ values: "falsy" }).isString().trim().isLength({ max: 1000 }).withMessage("Comment is too long"),
];
const replyRules = [
  body("text").isString().trim().isLength({ min: 2, max: 500 }).withMessage("Reply must be 2 to 500 characters"),
];

// Event ke neeche (index.js mein "/events" se pehle lagta hai)
router.get("/events/:eventId/reviews", listReviews);
router.get("/events/:eventId/reviews/me", protect, myReviewStatus);
router.put("/events/:eventId/reviews", protect, reviewRules, validate, saveReview);
router.delete("/events/:eventId/reviews", protect, deleteOwn);

router.post("/reviews/:id/reply", protect, authorize("organizer", "admin"), replyRules, validate, replyToReview);
router.delete("/reviews/:id", protect, authorize("admin"), adminDelete);

export default router;