import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true }, // fixed, jaise "music"
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 40 },
    gradient: { type: String, required: true, trim: true, maxlength: 60 }, // Tailwind classes
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { versionKey: false, transform: (d, r) => { delete r._id; return r; } } }
);

export default mongoose.model("Category", categorySchema);