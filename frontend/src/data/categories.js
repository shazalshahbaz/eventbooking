import {
  Music, Cpu, Briefcase, Palette,
  UtensilsCrossed, Trophy, HeartPulse, GraduationCap,
} from "lucide-react";

export const categories = [
  { id: "music", name: "Music", icon: Music, gradient: "from-fuchsia-500 to-purple-600" },
  { id: "tech", name: "Technology", icon: Cpu, gradient: "from-indigo-500 to-blue-600" },
  { id: "business", name: "Business", icon: Briefcase, gradient: "from-navy-800 to-indigo-600" },
  { id: "art", name: "Art & Culture", icon: Palette, gradient: "from-pink-500 to-rose-500" },
  { id: "food", name: "Food & Drink", icon: UtensilsCrossed, gradient: "from-amber-500 to-orange-500" },
  { id: "sports", name: "Sports", icon: Trophy, gradient: "from-emerald-500 to-teal-600" },
  { id: "wellness", name: "Wellness", icon: HeartPulse, gradient: "from-teal-400 to-cyan-600" },
  { id: "education", name: "Education", icon: GraduationCap, gradient: "from-violet-500 to-brand-700" },
];

// Jaldi dhoondne ke liye: categoryMap["music"] => poora object
export const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]));