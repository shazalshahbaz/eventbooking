import { Router } from "express";
import { listPublic } from "../controllers/category.controller.js";

const router = Router();
router.get("/", listPublic);

export default router;