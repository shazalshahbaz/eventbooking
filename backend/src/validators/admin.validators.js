import { body, param, query } from "express-validator";
import { ROLES, USER_STATUS } from "../models/User.js";

export const userIdRule = [param("id").isMongoId().withMessage("Invalid user id")];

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