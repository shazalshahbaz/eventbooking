import { CalendarDays, MapPin } from "lucide-react";
import { formatDateTime, formatPrice } from "../../utils/format.js";

export default function OrderSummary({ event, ticket, quantity }) {
  const total = ticket.price * quantity;

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900 lg:sticky lg:top-24">
      <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Order summary</h2>

      <h3 className="mt-4 font-bold text-navy-900 dark:text-white">{event.title}</h3>
      <p className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <CalendarDays size={16} aria-hidden="true" /> {formatDateTime(event.startDate)}
      </p>
      <p className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <MapPin size={16} aria-hidden="true" /> {event.venue}, {event.city}
      </p>

      <dl className="mt-5 space-y-3 border-t border-slate-200 pt-5 text-sm dark:border-white/10">
        <div className="flex justify-between">
          <dt className="text-slate-600 dark:text-slate-400">{ticket.name} x {quantity}</dt>
          <dd className="font-semibold text-navy-900 dark:text-white">{formatPrice(ticket.price * quantity)}</dd>
        </div>
        <div className="flex justify-between border-t border-slate-200 pt-3 text-base dark:border-white/10">
          <dt className="font-bold text-navy-900 dark:text-white">Total</dt>
          <dd className="text-xl font-extrabold text-navy-900 dark:text-white">{formatPrice(total)}</dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Final price is confirmed by our server when you continue.
      </p>
    </aside>
  );
}