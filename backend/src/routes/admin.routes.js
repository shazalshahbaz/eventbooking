import { Router } from "express";
import { adminOnly } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { getStats } from "../controllers/adminStats.controller.js";
import { listUsers, getUser, setRole, setStatus } from "../controllers/adminUser.controller.js";
import { userIdRule, userListRules, roleRules, statusRules } from "../validators/admin.validators.js";

const router = Router();

router.use(...adminOnly); // is file ke SAB routes sirf admin ke liye

router.get("/stats", getStats);

router.get("/users", userListRules, validate, listUsers);
router.get("/users/:id", userIdRule, validate, getUser);
router.patch("/users/:id/role", userIdRule, roleRules, validate, setRole);
router.patch("/users/:id/status", userIdRule, statusRules, validate, setStatus);

export default router;