import { ArrowUpDown } from "lucide-react";

const options = [
  { value: "popular", label: "Most popular" },
  { value: "date", label: "Date: soonest first" },
  { value: "dateDesc", label: "Date: latest first" },
  { value: "priceAsc", label: "Price: low to high" },
  { value: "priceDesc", label: "Price: high to low" },
];

export default function SortSelect({ value, onChange }) {
  return (
    <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm dark:border-white/10 dark:bg-navy-900">
      <ArrowUpDown size={16} className="text-brand-600 dark:text-brand-400" aria-hidden="true" />
      <span className="sr-only">Sort events</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent font-medium text-slate-800 outline-none dark:text-white"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="text-slate-900">
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}