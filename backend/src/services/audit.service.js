import AuditLog from "../models/AuditLog.js";

// Fail ho to admin ka kaam na rukay, lekin error log ho
export const logAudit = async (req, { action, targetType, targetId, targetLabel = "", before, after, reason = "" }) => {
  try {
    await AuditLog.create({
      admin: req.user._id,
      adminEmail: req.user.email,
      action,
      targetType,
      targetId: String(targetId),
      targetLabel,
      before,
      after,
      reason,
      ip: req.ip || "",
    });
  } catch (err) {
    console.error("Audit log failed:", err.message);
  }
};