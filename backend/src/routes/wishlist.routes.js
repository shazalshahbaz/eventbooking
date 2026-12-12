import { Router } from "express";
import { listWishlist, listIds, toggleWishlist } from "../controllers/wishlist.controller.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.get("/", listWishlist);
router.get("/ids", listIds); // "/:eventId" se pehle
router.post("/:eventId", toggleWishlist);

export default router;