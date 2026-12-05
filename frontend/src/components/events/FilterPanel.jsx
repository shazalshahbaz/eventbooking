import { useEffect, useState } from "react";
import { categories, categoryMap } from "../../data/categories.js";
import Button from "../ui/Button.jsx";
import Skeleton from "../ui/Skeleton.jsx";

const fallbackCities = ["Islamabad", "Karachi", "Lahore", "Murree", "Rawalpindi"];

const pricePresets = [
  { label: "Free", min: "", max: "0" },
  { label: "Under 1,000", min: "", max: "1000" },
  { label: "1,000 - 3,000", min: "1000", max: "3000" },
  { label: "3,000+", min: "3000", max: "" },
];

const inputStyle =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-white/10 dark:bg-navy-900 dark:text-white dark:[color-scheme:dark]";

function Group({ title, children }) {
  return (
    <fieldset className="border-b border-slate-200 pb-5 dark:border-white/10">
      <legend className="mb-3 text-sm font-bold uppercase tracking-wider text-navy-900 dark:text-white">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function Check({ label, count, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-lg px-1 py-1.5 text-sm text-slate-700 hover:bg-lavender-100 dark:text-slate-300 dark:hover:bg-white/5">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded accent-brand-600"
      />
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-xs text-slate-400">{count}</span>}
    </label>
  );
}

export default function FilterPanel({ filters, setFilter, clearFilters, activeCount, options, optionsLoading }) {
  const [minP, setMinP] = useState(filters.minPrice);
  const [maxP, setMaxP] = useState(filters.maxPrice);

  // URL badle (jaise "Clear all") to inputs bhi badal jayein
  useEffect(() => {
    setMinP(filters.minPrice);
    setMaxP(filters.maxPrice);
  }, [filters.minPrice, filters.maxPrice]);

  const today = new Date().toISOString().slice(0, 10);
  const counts = Object.fromEntries((options?.categories || []).map((c) => [c.id, c.count]));
  const cities = options?.cities?.length ? options.cities : fallbackCities;

  const toggle = (key, value) => {
    const list = filters[key];
    setFilter({ [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] });
  };

  const applyPrice = (e) => {
    e.preventDefault();
    let min = minP;
    let max = maxP;
    if (min !== "" && max !== "" && Number(min) > Number(max)) [min, max] = [max, min];
    setFilter({ minPrice: min, maxPrice: max });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Filters</h2>
        {activeCount > 0 && (
          <button
            onClick={clearFilters}
            className="text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Clear all ({activeCount})
          </button>
        )}
      </div>

      <Group title="Category">
        <div className="space-y-0.5">
          {categories.map((c) => (
            <Check
              key={c.id}
              label={c.name}
              count={optionsLoading ? undefined : counts[c.id] ?? 0}
              checked={filters.category.includes(c.id)}
              onChange={() => toggle("category", c.id)}
            />
          ))}
        </div>
      </Group>

      <Group title="Location">
        {optionsLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full" />
            ))}
          </div>
        ) : (
          <div className="space-y-0.5">
            {cities.map((city) => (
              <Check
                key={city}
                label={city}
                checked={filters.city.includes(city)}
                onChange={() => toggle("city", city)}
              />
            ))}
          </div>
        )}
      </Group>

      <Group title="Date">
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
            From
            <input
              type="date"
              min={today}
              value={filters.dateFrom}
              onChange={(e) => setFilter({ dateFrom: e.target.value })}
              className={`${inputStyle} mt-1`}
            />
          </label>
          <label className="text-xs font-medium text-slate-500 dark:text-slate-400">
            To
            <input
              type="date"
              min={filters.dateFrom || today}
              value={filters.dateTo}
              onChange={(e) => setFilter({ dateTo: e.target.value })}
              className={`${inputStyle} mt-1`}
            />
          </label>
        </div>
      </Group>

      <Group title="Ticket price (Rs)">
        <div className="mb-3 flex flex-wrap gap-2">
          {pricePresets.map((p) => {
            const active = filters.minPrice === p.min && filters.maxPrice === p.max;
            return (
              <button
                key={p.label}
                onClick={() => setFilter({ minPrice: p.min, maxPrice: p.max })}
                aria-pressed={active}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-slate-200 text-slate-600 hover:border-brand-400 dark:border-white/10 dark:text-slate-300"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={applyPrice} className="flex items-end gap-2">
          <label className="flex-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Min
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={minP}
              onChange={(e) => setMinP(e.target.value)}
              placeholder={options ? String(options.price.min) : "0"}
              className={`${inputStyle} mt-1`}
            />
          </label>
          <label className="flex-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Max
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={maxP}
              onChange={(e) => setMaxP(e.target.value)}
              placeholder={options ? String(options.price.max) : "10000"}
              className={`${inputStyle} mt-1`}
            />
          </label>
          <Button type="submit" variant="outline" className="shrink-0">
            Apply
          </Button>
        </form>
      </Group>
    </div>
  );
}