import { Router } from "express";
import { body, param } from "express-validator";
import rateLimit from "express-rate-limit";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import ApiError from "../utils/ApiError.js";
import { start, list, unreadCount, messages, send } from "../controllers/conversation.controller.js";

const router = Router();
router.use(protect);

// Spam se bachao: har user 20 messages per minute
const sendLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => String(req.user._id),
  handler: (req, res, next) => next(new ApiError(429, "You are sending messages too fast. Please slow down")),
});

const textRule = body("text")
  .isString().withMessage("Message is required")
  .trim()
  .isLength({ min: 1, max: 1000 }).withMessage("Message must be 1 to 1000 characters");

router.get("/", list);
router.get("/unread-count", unreadCount); // "/:id" se pehle
router.post("/", sendLimiter, body("eventId").isMongoId().withMessage("Invalid event"), textRule, validate, start);
router.get("/:id/messages", param("id").isMongoId().withMessage("Invalid id"), validate, messages);
router.post("/:id/messages", sendLimiter, param("id").isMongoId().withMessage("Invalid id"), textRule, validate, send);

export default router;