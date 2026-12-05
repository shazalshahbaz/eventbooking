import { Link } from "react-router-dom";
import { ArrowRight, TrendingUp } from "lucide-react";
import { categoryMap } from "../../data/categories.js";
import { formatCompact, formatDate } from "../../utils/format.js";

export default function TrendingItem({ event, rank }) {
  const category = categoryMap[event.category];
  const Icon = category.icon;

  return (
    <Link
      to={`/events/${event._id}`}
      className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition duration-300 hover:border-brand-400 hover:shadow-lg hover:shadow-brand-600/10 dark:border-white/10 dark:bg-navy-900 dark:hover:border-brand-400"
    >
      <span
        aria-hidden="true"
        className="w-8 text-center text-3xl font-extrabold text-brand-200 transition group-hover:text-brand-500 dark:text-white/20"
      >
        {rank}
      </span>
      <div
        className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${category.gradient}`}
      >
        <Icon size={26} className="text-white" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-bold text-navy-900 dark:text-white">{event.title}</h3>
        <p className="truncate text-sm text-slate-500 dark:text-slate-400">
          {event.city} • {formatDate(event.startDate)}
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-teal-600 dark:text-teal-300">
          <TrendingUp size={14} aria-hidden="true" />
          {formatCompact(event.attendees)} going
        </p>
      </div>
      <ArrowRight
        size={20}
        aria-hidden="true"
        className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-brand-600"
      />
    </Link>
  );
}