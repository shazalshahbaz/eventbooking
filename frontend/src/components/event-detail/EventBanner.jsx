import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarDays, Clock, MapPin, Star, Users } from "lucide-react";
import Container from "../ui/Container.jsx";
import { categoryMap } from "../../data/categories.js";
import { assetUrl } from "../../utils/assets.js";
import { formatCompact, formatLongDate, formatTime } from "../../utils/format.js";

export default function EventBanner({ event }) {
  const category = categoryMap[event.category];
  const Icon = category.icon;

  return (
    <section className={`relative isolate overflow-hidden bg-gradient-to-br ${category.gradient} text-white`}>
      {event.bannerUrl && (
        <img src={assetUrl(event.bannerUrl)} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-navy-950/55" />      <Icon
        aria-hidden="true"
        size={320}
        strokeWidth={1}
        className="absolute -right-10 -top-6 -z-10 text-white/10"
      />

      <Container className="py-12 sm:py-16">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 transition hover:text-white"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to events
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-6"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
              {category.name}
            </span>
            {event.soldOut && (
              <span className="rounded-full bg-red-500 px-3 py-1 text-xs font-bold">Sold out</span>
            )}
          </div>

          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            {event.title}
          </h1>

          <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm sm:text-base">
            <li className="flex items-center gap-2">
              <CalendarDays size={18} aria-hidden="true" /> {formatLongDate(event.startDate)}
            </li>
            <li className="flex items-center gap-2">
              <Clock size={18} aria-hidden="true" /> {formatTime(event.startDate)} - {formatTime(event.endDate)}
            </li>
            <li className="flex items-center gap-2">
              <MapPin size={18} aria-hidden="true" /> {event.venue}, {event.city}
            </li>
            <li className="flex items-center gap-2">
              <Star size={18} className="fill-amber-300 text-amber-300" aria-hidden="true" /> {event.rating}
            </li>
            <li className="flex items-center gap-2">
              <Users size={18} aria-hidden="true" /> {formatCompact(event.attendees)} going
            </li>
          </ul>
        </motion.div>
      </Container>
    </section>
  );
}