import { Router } from "express";
import { adminOnly } from "../middleware/auth.js";
import { preview } from "../controllers/emailPreview.controller.js";

const router = Router();

router.use(...adminOnly);
router.get("/:name", preview);

export default router;