import { Router } from "express";
import {
  getProfile,
  updateProfile,
  changePassword,
  listUsers,
} from "../controllers/user.controller.js";
import { protect, authorize } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { updateProfileRules, changePasswordRules } from "../validators/user.validators.js";

const router = Router();

router.use(protect); // is file ke saare routes ke liye login zaroori

router.get("/me", getProfile);
router.patch("/me", updateProfileRules, validate, updateProfile);
router.patch("/me/password", changePasswordRules, validate, changePassword);
router.get("/", authorize("admin"), listUsers);

export default router;