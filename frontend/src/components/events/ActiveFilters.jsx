import { X } from "lucide-react";
import { categoryMap } from "../../data/categories.js";

const priceLabel = (min, max) => {
  if (max === "0" && !min) return "Free";
  if (min && max) return `Rs ${min} - ${max}`;
  if (min) return `Rs ${min}+`;
  return `Under Rs ${max}`;
};

const dateLabel = (from, to) => {
  if (from && to) return `${from} to ${to}`;
  return from ? `From ${from}` : `Until ${to}`;
};

function Chip({ label, onRemove }) {
  return (
    <button
      onClick={onRemove}
      aria-label={`Remove filter: ${label}`}
      className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-100 dark:bg-white/10 dark:text-brand-200 dark:hover:bg-white/15"
    >
      {label}
      <X size={14} aria-hidden="true" />
    </button>
  );
}

export default function ActiveFilters({ filters, setFilter, clearFilters, activeCount }) {
  if (activeCount === 0) return null;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {filters.search && (
        <Chip label={`"${filters.search}"`} onRemove={() => setFilter({ search: "" })} />
      )}
      {filters.category.map((c) => (
        <Chip
          key={c}
          label={categoryMap[c]?.name || c}
          onRemove={() => setFilter({ category: filters.category.filter((v) => v !== c) })}
        />
      ))}
      {filters.city.map((c) => (
        <Chip key={c} label={c} onRemove={() => setFilter({ city: filters.city.filter((v) => v !== c) })} />
      ))}
      {(filters.dateFrom || filters.dateTo) && (
        <Chip
          label={dateLabel(filters.dateFrom, filters.dateTo)}
          onRemove={() => setFilter({ dateFrom: "", dateTo: "" })}
        />
      )}
      {(filters.minPrice || filters.maxPrice) && (
        <Chip
          label={priceLabel(filters.minPrice, filters.maxPrice)}
          onRemove={() => setFilter({ minPrice: "", maxPrice: "" })}
        />
      )}
      {activeCount > 1 && (
        <button
          onClick={clearFilters}
          className="px-2 text-xs font-semibold text-slate-500 hover:text-brand-600 hover:underline dark:text-slate-400"
        >
          Clear all
        </button>
      )}
    </div>
  );
}