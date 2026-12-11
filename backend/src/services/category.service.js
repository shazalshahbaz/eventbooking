import Category from "../models/Category.js";

const DEFAULTS = [
  { id: "music", name: "Music", gradient: "from-fuchsia-500 to-purple-600" },
  { id: "tech", name: "Technology", gradient: "from-indigo-500 to-blue-600" },
  { id: "business", name: "Business", gradient: "from-navy-800 to-indigo-600" },
  { id: "art", name: "Art & Culture", gradient: "from-pink-500 to-rose-500" },
  { id: "food", name: "Food & Drink", gradient: "from-amber-500 to-orange-500" },
  { id: "sports", name: "Sports", gradient: "from-emerald-500 to-teal-600" },
  { id: "wellness", name: "Wellness", gradient: "from-teal-400 to-cyan-600" },
  { id: "education", name: "Education", gradient: "from-violet-500 to-brand-700" },
];

// Sirf wo categories banata hai jo maujood nahi; purani tabdeeliyan nahi chhedta
export const seedCategories = async () => {
  for (const [i, c] of DEFAULTS.entries()) {
    await Category.updateOne({ id: c.id }, { $setOnInsert: { ...c, order: i, active: true } }, { upsert: true });
  }
};

export const isCategoryActive = async (id) => !!(await Category.exists({ id, active: true }));