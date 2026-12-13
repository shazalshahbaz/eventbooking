import mongoose from "mongoose";

export const CATEGORIES = [
  "music", "tech", "business", "art",
  "food", "sports", "wellness", "education",
];

export const EVENT_STATUS = ["draft", "pending_review", "published", "rejected", "cancelled"];

// Ticket type (Standard, VIP...) event ke andar hi save hoti hai
const ticketSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    price: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 1 },
    sold: { type: Number, default: 0, min: 0 },
  },
  { toJSON: { virtuals: true }, id: false }
);

// Virtual = database mein save nahi hota, jawab banate waqt khud calculate hota hai
ticketSchema.virtual("available").get(function () {
  return Math.max(this.capacity - this.sold, 0);
});

const eventSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: EVENT_STATUS, default: "draft", index: true },
    reviewNote: { type: String, default: "" }, // reject/takedown ki wajah
    reviewedAt: Date,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    title: { type: String, required: [true, "Title is required"], trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: CATEGORIES },
    city: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    startingPrice: { type: Number, default: 0, min: 0 }, // sab se sasti ticket (khud set hota hai)
    tickets: {
      type: [ticketSchema],
      validate: [(v) => v.length > 0, "At least one ticket type is required"],
    },
    organizer: {
      name: { type: String, required: true },
      bio: String,
      verified: { type: Boolean, default: false },
      eventsHosted: { type: Number, default: 0 },
      email: String,
    },
    highlights: [String],
    gallery: [String],
    bannerUrl: { type: String, default: "" },
    attendees: { type: Number, default: 0, min: 0 }, // popularity
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0, min: 0 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: { virtuals: true, versionKey: false } }
);

// Save se pehle sab se sasti ticket ki qeemat nikal kar rakh leta hai
eventSchema.pre("validate", function () {
  if (this.tickets?.length) {
    this.startingPrice = Math.min(...this.tickets.map((t) => t.price));
  }
});

eventSchema.virtual("ticketsLeft").get(function () {
  return (this.tickets || []).reduce((sum, t) => sum + Math.max(t.capacity - t.sold, 0), 0);
});

eventSchema.virtual("soldOut").get(function () {
  return this.ticketsLeft === 0;
});

// Indexes: filters aur sorting tez karte hain
eventSchema.index({ category: 1, city: 1, startDate: 1 });
eventSchema.index({ attendees: -1 });
eventSchema.index({ startingPrice: 1 });
eventSchema.index({ status: 1, startDate: 1 });

export default mongoose.model("Event", eventSchema);