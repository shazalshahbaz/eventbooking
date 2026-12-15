import ApiError from "../utils/ApiError.js";
import { previewTemplate } from "../utils/emailTemplates.js";

// GET /api/admin/email-preview/:name
// names: confirmation, cancelled, event-cancelled, welcome, organizer, reset
export const preview = (req, res, next) => {
  const mail = previewTemplate(req.params.name);
  if (!mail) return next(new ApiError(404, "Unknown template"));

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  // Preview mein koi script/external cheez nahi chalegi
  res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
  res.status(200).send(mail.html);
};