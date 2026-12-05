import { ChevronLeft, ChevronRight } from "lucide-react";

// Misal: page 5 of 12 => [1, "...", 4, 5, 6, "...", 12]
const getPages = (page, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = [1];
  const start = Math.max(page - 1, 2);
  const end = Math.min(page + 1, total - 1);
  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push("...");
  pages.push(total);
  return pages;
};

const btn =
  "flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-brand-500";

export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
        className={`${btn} border border-slate-200 bg-white text-slate-600 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-navy-900 dark:text-slate-300 dark:hover:bg-white/10`}
      >
        <ChevronLeft size={18} />
      </button>

      {getPages(page, totalPages).map((p, i) =>
        p === "..." ? (
          <span key={`dots-${i}`} aria-hidden="true" className="px-1 text-slate-400">
            ...
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            aria-label={`Page ${p}`}
            aria-current={p === page ? "page" : undefined}
            className={`${btn} ${
              p === page
                ? "bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-md shadow-brand-600/30"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-brand-50 dark:border-white/10 dark:bg-navy-900 dark:text-slate-300 dark:hover:bg-white/10"
            }`}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Next page"
        className={`${btn} border border-slate-200 bg-white text-slate-600 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-navy-900 dark:text-slate-300 dark:hover:bg-white/10`}
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}