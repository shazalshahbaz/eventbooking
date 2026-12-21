import { Router } from "express";
import { list, markRead, markAllRead } from "../controllers/notification.controller.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.use(protect);

router.get("/", list);
router.post("/read-all", markAllRead); // "/:id/read" se pehle
router.patch("/:id/read", markRead);

export default router;