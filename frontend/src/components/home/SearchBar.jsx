import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Search, Tag } from "lucide-react";
import { categories } from "../../data/categories.js";
const cities = ["Islamabad", "Karachi", "Lahore", "Murree", "Rawalpindi"];
import Button from "../ui/Button.jsx";

function Field({ icon: Icon, label, children }) {
  return (
    <label className="flex items-center gap-3 rounded-xl px-4 py-3 transition focus-within:bg-lavender-100 dark:focus-within:bg-white/5">
      <Icon size={18} className="shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
      <span className="sr-only">{label}</span>
      {children}
    </label>
  );
}

const inputStyle =
  "w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-white";

export default function SearchBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("search", query.trim());
    if (city) params.set("city", city);
    if (category) params.set("category", category);
    navigate(`/events?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="mx-auto mt-10 grid max-w-4xl gap-1 rounded-2xl bg-white p-2 shadow-2xl shadow-black/30 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto] dark:bg-navy-900 dark:ring-1 dark:ring-white/10"
    >
      <Field icon={Search} label="Search events">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search events, artists..."
          className={inputStyle}
        />
      </Field>

      <Field icon={MapPin} label="Location">
        <select value={city} onChange={(e) => setCity(e.target.value)} className={inputStyle}>
          <option value="" className="text-slate-900">All locations</option>
          {cities.map((c) => (
            <option key={c} value={c} className="text-slate-900">{c}</option>
          ))}
        </select>
      </Field>

      <Field icon={Tag} label="Category">
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputStyle}>
          <option value="" className="text-slate-900">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id} className="text-slate-900">{c.name}</option>
          ))}
        </select>
      </Field>

      <Button type="submit" size="lg" className="sm:col-span-2 lg:col-span-1">
        <Search size={18} aria-hidden="true" /> Search
      </Button>
    </form>
  );
}