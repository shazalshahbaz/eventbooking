import { Star } from "lucide-react";

// Sirf dikhane ke liye
export function Stars({ value, size = 16 }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} aria-hidden="true"
          className={n <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-600"} />
      ))}
    </span>
  );
}

// Chunne ke liye: radio buttons (keyboard accessible)
export function StarInput({ value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">Your rating</legend>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer">
            <input type="radio" name="rating" value={n} checked={value === n} onChange={() => onChange(n)} className="peer sr-only" />
            <Star size={28} aria-hidden="true"
              className={`transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-brand-500 ${
                n <= value ? "fill-amber-400 text-amber-400" : "text-slate-300 hover:text-amber-300 dark:text-slate-600"}`} />
            <span className="sr-only">{n} star{n > 1 ? "s" : ""}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}