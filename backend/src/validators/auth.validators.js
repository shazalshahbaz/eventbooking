import { body, param } from "express-validator";

const passwordRule = (field) =>
  body(field)
    .isString().withMessage("Password is required")
    .isLength({ min: 8, max: 72 }).withMessage("Password must be 8 to 72 characters")
    .matches(/[A-Za-z]/).withMessage("Password must contain at least one letter")
    .matches(/\d/).withMessage("Password must contain at least one number");

const emailRule = body("email")
  .isString().withMessage("Email is required")
  .trim()
  .toLowerCase()
  .isEmail().withMessage("Enter a valid email address");

export const registerRules = [
  body("name")
    .isString().withMessage("Name is required")
    .trim()
    .isLength({ min: 2, max: 60 }).withMessage("Name must be 2 to 60 characters"),
  emailRule,
  passwordRule("password"),
  body("role")
    .optional()
    .isIn(["customer", "organizer"]).withMessage("Role must be customer or organizer"),
];

export const loginRules = [
  emailRule,
  body("password").isString().notEmpty().withMessage("Password is required"),
];

export const forgotRules = [emailRule];

export const resetRules = [
  param("token").isHexadecimal().isLength({ min: 64, max: 64 }).withMessage("Reset link is invalid"),
  passwordRule("password"),
];

export { passwordRule };