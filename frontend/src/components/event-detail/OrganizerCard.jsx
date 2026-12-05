import { BadgeCheck, CalendarCheck, Mail } from "lucide-react";

export default function OrganizerCard({ organizer }) {
  const initials = organizer.name
    .split(" ")
    .filter((w) => /[A-Za-z]/.test(w[0]))
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <section
      aria-labelledby="organizer-title"
      className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900"
    >
      <h2 id="organizer-title" className="text-xl font-extrabold text-navy-900 dark:text-white">
        Organizer
      </h2>

      <div className="mt-4 flex items-start gap-4">
        <span
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-teal-500 text-lg font-extrabold text-white"
        >
          {initials}
        </span>
        <div className="min-w-0">
          <p className="flex flex-wrap items-center gap-2 font-bold text-navy-900 dark:text-white">
            {organizer.name}
            {organizer.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
                <BadgeCheck size={14} aria-hidden="true" /> Verified
              </span>
            )}
          </p>
          <p className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <CalendarCheck size={15} aria-hidden="true" />
            {organizer.eventsHosted} events hosted
          </p>
        </div>
      </div>

      {organizer.bio && (
        <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{organizer.bio}</p>
      )}

      {organizer.email && (
        <a
          href={`mailto:${organizer.email}`}
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400"
        >
          <Mail size={16} aria-hidden="true" /> Contact organizer
        </a>
      )}
    </section>
  );
}