import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

// Validator rules ke baad chalta hai; ghalti ho to 422 error bhejta hai
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  next(new ApiError(422, "Validation failed", errors));
};

export default validate;