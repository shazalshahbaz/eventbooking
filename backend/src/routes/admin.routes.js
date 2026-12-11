import { Router } from "express";
import { adminOnly } from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { getStats } from "../controllers/adminStats.controller.js";
import { listUsers, getUser, setRole, setStatus } from "../controllers/adminUser.controller.js";
import {
  listEvents, getEvent, approveEvent, rejectEvent, takedownEvent,
} from "../controllers/adminEvent.controller.js";
import { listOrganizers, setVerified } from "../controllers/adminOrganizer.controller.js";
import { listBookings, adminCancelBooking } from "../controllers/adminBooking.controller.js";
import {
  paymentOverview, revenueAnalytics, listAuditLogs,
  exportUsers, exportEvents, exportBookings, exportPayments,
} from "../controllers/adminReports.controller.js";
import { listAdmin, updateCategory } from "../controllers/category.controller.js";
import {
  userIdRule, userListRules, roleRules, statusRules, eventListRules, reasonRules, verifyRules,
  bookingListRules, auditListRules, optionalReason, categoryIdRule, categoryUpdateRules,
} from "../validators/admin.validators.js";

const router = Router();

router.use(...adminOnly);

router.get("/stats", getStats);

router.get("/users", userListRules, validate, listUsers);
router.get("/users/:id", userIdRule, validate, getUser);
router.patch("/users/:id/role", userIdRule, roleRules, validate, setRole);
router.patch("/users/:id/status", userIdRule, statusRules, validate, setStatus);

router.get("/organizers", userListRules, validate, listOrganizers);
router.patch("/organizers/:id/verify", userIdRule, verifyRules, validate, setVerified);

router.get("/events", eventListRules, validate, listEvents);
router.get("/events/:id", userIdRule, validate, getEvent);
router.post("/events/:id/approve", userIdRule, validate, approveEvent);
router.post("/events/:id/reject", userIdRule, reasonRules, validate, rejectEvent);
router.post("/events/:id/takedown", userIdRule, reasonRules, validate, takedownEvent);

router.get("/bookings", bookingListRules, validate, listBookings);
router.post("/bookings/:id/cancel", userIdRule, optionalReason, validate, adminCancelBooking);

router.get("/payments", paymentOverview);
router.get("/analytics/revenue", revenueAnalytics);
router.get("/audit-logs", auditListRules, validate, listAuditLogs);

router.get("/categories", listAdmin);
router.patch("/categories/:catId", categoryIdRule, categoryUpdateRules, validate, updateCategory);

router.get("/exports/users", exportUsers);
router.get("/exports/events", exportEvents);
router.get("/exports/bookings", exportBookings);
router.get("/exports/payments", exportPayments);

export default router;
