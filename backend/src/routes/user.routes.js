import { Router } from "express";
import { body } from "express-validator";
import {
  getProfile,
  updateProfile,
  changePassword,
  listUsers,
} from "../controllers/user.controller.js";
import { updatePreferences } from "../controllers/preferences.controller.js";
import { protect, authorize } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { updateProfileRules, changePasswordRules } from "../validators/user.validators.js";

const router = Router();

router.use(protect); // is file ke saare routes ke liye login zaroori

router.get("/me", getProfile);
router.patch("/me", updateProfileRules, validate, updateProfile);
router.patch("/me/password", changePasswordRules, validate, changePassword);
router.patch(
  "/me/preferences",
  body("emailNotifications").isBoolean().withMessage("emailNotifications must be true or false").toBoolean(),
  validate,
  updatePreferences
);
router.get("/", authorize("admin"), listUsers);

export default router;