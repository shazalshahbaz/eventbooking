import { body, param, query } from "express-validator";
import { CATEGORIES, EVENT_STATUS } from "../models/Event.js";

export const idRule = [param("id").isMongoId().withMessage("Invalid event id")];

// required=true: create (sab zaroori), false: edit (jo bheja wohi check)
const eventRules = (required) => {
  const f = (name) => (required ? body(name) : body(name).optional());
  return [
    f("title").isString().withMessage("Title is required").trim()
      .isLength({ min: 3, max: 120 }).withMessage("Title must be 3 to 120 characters"),
    f("description").isString().withMessage("Description is required").trim()
      .isLength({ min: 10, max: 5000 }).withMessage("Description must be 10 to 5000 characters"),
    f("category").isIn(CATEGORIES).withMessage("Invalid category"),
    f("city").isString().withMessage("City is required").trim()
      .isLength({ min: 2, max: 60 }).withMessage("City must be 2 to 60 characters"),
    f("venue").isString().withMessage("Venue is required").trim()
      .isLength({ min: 2, max: 120 }).withMessage("Venue must be 2 to 120 characters"),
    f("startDate").isISO8601().withMessage("A valid start date and time is required").toDate(),
    f("endDate").isISO8601().withMessage("A valid end date and time is required").toDate(),

    f("tickets").isArray({ min: 1, max: 10 }).withMessage("Add 1 to 10 ticket types"),
    body("tickets.*._id").optional().isMongoId().withMessage("Invalid ticket id"),
    body("tickets.*.name").isString().withMessage("Ticket name is required").trim()
      .isLength({ min: 1, max: 40 }).withMessage("Ticket name must be 1 to 40 characters"),
    body("tickets.*.description").optional({ values: "falsy" }).isString().trim()
      .isLength({ max: 120 }).withMessage("Ticket description can be up to 120 characters"),
    body("tickets.*.price").isInt({ min: 0, max: 1000000 })
      .withMessage("Price must be a whole number from 0 to 1,000,000").toInt(),
    body("tickets.*.capacity").isInt({ min: 1, max: 100000 })
      .withMessage("Quantity must be a whole number from 1 to 100,000").toInt(),

    body("highlights").optional().isArray({ max: 8 }).withMessage("Up to 8 highlights"),
    body("highlights.*").isString().trim().isLength({ min: 1, max: 100 })
      .withMessage("Each highlight must be 1 to 100 characters"),
  ];
};

export const createEventRules = eventRules(true);
export const updateEventRules = eventRules(false);

export const statusRules = [
  body("status").isIn(["draft", "pending_review", "published", "cancelled"]).withMessage("Invalid status"),
];

export const listRules = [
  query("status").optional().isIn(EVENT_STATUS).withMessage("Invalid status"),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
  query("search").optional().isString().trim().isLength({ max: 100 }),
];