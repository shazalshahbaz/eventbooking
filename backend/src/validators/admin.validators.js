import { body, param, query } from "express-validator";
import { ROLES, USER_STATUS } from "../models/User.js";

export const userIdRule = [param("id").isMongoId().withMessage("Invalid id")];

export const userListRules = [
  query("role").optional().isIn(ROLES).withMessage("Invalid role"),
  query("status").optional().isIn(USER_STATUS).withMessage("Invalid status"),
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
];

export const roleRules = [body("role").isIn(ROLES).withMessage("Invalid role")];

export const statusRules = [
  body("status").isIn(USER_STATUS).withMessage("Invalid status"),
  body("reason").optional({ values: "falsy" }).isString().trim().isLength({ max: 300 }),
];

export const eventListRules = [
  query("status").optional().isIn(["draft", "pending_review", "published", "rejected", "cancelled"]).withMessage("Invalid status"),
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
];

export const reasonRules = [
  body("reason").isString().withMessage("A reason is required").trim()
    .isLength({ min: 5, max: 300 }).withMessage("Reason must be 5 to 300 characters"),
];

export const verifyRules = [body("verified").isBoolean().withMessage("verified must be true or false").toBoolean()];

export const bookingListRules = [
  query("status").optional().isIn(["pending", "confirmed", "cancelled", "expired"]).withMessage("Invalid status"),
  query("payment").optional().isString().trim().isLength({ max: 30 }),
  query("event").optional().isMongoId().withMessage("Invalid event id"),
  query("search").optional().isString().trim().isLength({ max: 100 }),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
];

export const auditListRules = [
  query("action").optional().isString().trim().isLength({ max: 50 }),
  query("targetType").optional().isIn(["user", "event", "booking", "category"]),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
];

export const optionalReason = [body("reason").optional({ values: "falsy" }).isString().trim().isLength({ max: 300 })];

export const categoryIdRule = [param("catId").isString().trim().isLength({ min: 2, max: 30 }).withMessage("Invalid category")];

export const categoryUpdateRules = [
  body("name").optional().isString().trim().isLength({ min: 2, max: 40 }).withMessage("Name must be 2 to 40 characters"),
  body("gradient").optional().isString().trim().matches(/^from-[\w-]+ to-[\w-]+$/).withMessage("Gradient must look like: from-pink-500 to-rose-500"),
  body("active").optional().isBoolean().withMessage("active must be true or false").toBoolean(),
];