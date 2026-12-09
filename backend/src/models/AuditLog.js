import mongoose from "mongoose";

const auditSchema = new mongoose.Schema(
  {
    admin: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    adminEmail: { type: String, required: true },
    action: { type: String, required: true, index: true }, // jaise "user.suspend"
    targetType: { type: String, required: true }, // user | event | booking | category
    targetId: { type: String, required: true },
    targetLabel: { type: String, default: "" },
    before: { type: mongoose.Schema.Types.Mixed },
    after: { type: mongoose.Schema.Types.Mixed },
    reason: { type: String, default: "" },
    ip: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

auditSchema.index({ createdAt: -1 });

// Sirf padhne ke liye: update/delete band
const block = function (next) {
  next(new Error("Audit logs are read-only"));
};
["updateOne", "updateMany", "findOneAndUpdate", "findOneAndDelete", "deleteOne", "deleteMany", "replaceOne"].forEach(
  (op) => auditSchema.pre(op, block)
);

export default mongoose.model("AuditLog", auditSchema);