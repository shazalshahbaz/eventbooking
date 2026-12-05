import { Router } from "express";
import {
  register,
  login,
  refresh,
  logout,
  logoutAll,
  getMe,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller.js";
import { protect } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { authLimiter, loginLimiter, forgotLimiter } from "../middleware/rateLimiter.js";
import {
  registerRules,
  loginRules,
  forgotRules,
  resetRules,
} from "../validators/auth.validators.js";

const router = Router();

router.post("/register", authLimiter, registerRules, validate, register);
router.post("/login", loginLimiter, loginRules, validate, login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.post("/logout-all", protect, logoutAll);
router.get("/me", protect, getMe);
router.post("/forgot-password", forgotLimiter, forgotRules, validate, forgotPassword);
router.post("/reset-password/:token", authLimiter, resetRules, validate, resetPassword);

export default router;