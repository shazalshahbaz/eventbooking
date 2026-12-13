
import { Link } from "react-router-dom";
import { CalendarDays, Heart, MapPin, Star, Users } from "lucide-react";
import { categoryMap } from "../../data/categories.js";
import { assetUrl } from "../../utils/assets.js";
import { formatCompact, formatDate, formatFromPrice } from "../../utils/format.js";
import { useWishlist } from "../../context/WishlistContext.jsx";

export default function EventCard({ event }) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(event._id);
  const category = categoryMap[event.category];
  const Icon = category.icon;
  const detailPath = `/events/${event._id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-brand-600/10 dark:border-white/10 dark:bg-navy-900">
      <div
        className={`relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br ${category.gradient}`}
      >
        {event.bannerUrl ? (
          <>
            <img
              src={assetUrl(event.bannerUrl)}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </>
        ) : (
          <Icon
            size={96}
            strokeWidth={1.25}
            aria-hidden="true"
            className="text-white/25 transition duration-500 group-hover:rotate-6 group-hover:scale-110"
          />
        )}
        <span className="absolute left-4 top-4 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
          {category.name}
        </span>
        {event.soldOut && (
          <span className="absolute bottom-4 left-4 rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white shadow">
            Sold out
          </span>
        )}
        <button
         onClick={() => toggle(event._id)}
          aria-label={saved ? "Remove from saved" : "Save event"}
          aria-pressed={saved}
          className="absolute right-4 top-4 rounded-full bg-white/20 p-2 text-white backdrop-blur transition hover:bg-white/35"
        >
          <Heart size={16} className={saved ? "fill-white" : ""} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-brand-600 dark:text-teal-300">
          <CalendarDays size={16} aria-hidden="true" />
          {formatDate(event.startDate)}
        </p>
        <h3 className="mt-2 text-lg font-bold leading-snug text-navy-900 dark:text-white">
          <Link to={detailPath} className="hover:text-brand-600 dark:hover:text-brand-400">
            {event.title}
          </Link>
        </h3>
        <p className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <MapPin size={16} aria-hidden="true" />
          {event.venue}, {event.city}
        </p>

        <div className="mt-3 flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <Star size={15} className="fill-amber-400 text-amber-400" aria-hidden="true" />
            {event.rating}
          </span>
          <span className="flex items-center gap-1">
            <Users size={15} aria-hidden="true" />
            {formatCompact(event.attendees)} going
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/10">
          <span className="text-lg font-extrabold text-navy-900 dark:text-white">
            {formatFromPrice(event.startingPrice)}
          </span>
          <Link
            to={detailPath}
            className="rounded-lg bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 transition hover:bg-brand-600 hover:text-white dark:bg-white/10 dark:text-brand-200 dark:hover:bg-brand-600 dark:hover:text-white"
          >
            {event.soldOut ? "View" : "Book now"}
          </Link>
        </div>
      </div>
    </article>
  );
}