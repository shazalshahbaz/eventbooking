import { body } from "express-validator";
import { passwordRule } from "./auth.validators.js";

export const updateProfileRules = [
  body("name")
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 60 }).withMessage("Name must be 2 to 60 characters"),
  body("phone")
    .optional({ values: "falsy" }) // khali string = phone hata dena
    .trim()
    .matches(/^[0-9+\-\s]{7,20}$/).withMessage("Enter a valid phone number"),
];

export const changePasswordRules = [
  body("currentPassword").isString().notEmpty().withMessage("Current password is required"),
  passwordRule("newPassword"),
];