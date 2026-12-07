import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Minus, Plus, Ticket } from "lucide-react";
import Button from "../ui/Button.jsx";
import { formatPrice } from "../../utils/format.js";

const MAX_PER_ORDER = 10;

export default function TicketSelector({ tickets, soldOut, eventId }) {
  const [qty, setQty] = useState({}); // { ticketId: number }

    const navigate = useNavigate();

  const goToCheckout = () => {
    // Ek booking mein ek hi ticket type: jis ki quantity chuni ho wohi
    const chosen = tickets.find((t) => (qty[t._id] || 0) > 0);
    if (!chosen) return;
    navigate(`/checkout?event=${eventId}&ticket=${chosen._id}&qty=${qty[chosen._id]}`);
  };

    const change = (ticket, step) => {
    const limit = Math.min(ticket.available, MAX_PER_ORDER);
    setQty((q) => ({ [ticket._id]: Math.min(Math.max((q[ticket._id] || 0) + step, 0), limit) }));
  };

  const totalCount = Object.values(qty).reduce((a, b) => a + b, 0);
  const totalPrice = tickets.reduce((sum, t) => sum + (qty[t._id] || 0) * t.price, 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-brand-600/5 dark:border-white/10 dark:bg-navy-900">
      <h2 className="flex items-center gap-2 text-xl font-extrabold text-navy-900 dark:text-white">
        <Ticket size={22} className="text-brand-600 dark:text-brand-400" aria-hidden="true" />
        Tickets
      </h2>

      <ul className="mt-5 space-y-4">
        {tickets.map((t) => {
          const count = qty[t._id] || 0;
          const out = t.available === 0;
          const low = !out && t.available <= 20;

          return (
            <li
              key={t._id}
              className={`rounded-xl border p-4 ${
                count > 0
                  ? "border-brand-500 bg-brand-50/60 dark:bg-brand-600/10"
                  : "border-slate-200 dark:border-white/10"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-navy-900 dark:text-white">{t.name}</p>
                  {t.description && (
                    <p className="text-sm text-slate-500 dark:text-slate-400">{t.description}</p>
                  )}
                </div>
                <p className="shrink-0 font-extrabold text-navy-900 dark:text-white">{formatPrice(t.price)}</p>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <p
                  className={`text-xs font-semibold ${
                    out ? "text-red-600 dark:text-red-400" : low ? "text-amber-600 dark:text-amber-400" : "text-teal-600 dark:text-teal-300"
                  }`}
                >
                  {out ? "Sold out" : low ? `Only ${t.available} left!` : `${t.available} available`}
                </p>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => change(t, -1)}
                    disabled={count === 0}
                    aria-label={`Remove one ${t.name} ticket`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/20 dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-5 text-center font-bold text-navy-900 dark:text-white" aria-live="polite">
                    {count}
                  </span>
                  <button
                    onClick={() => change(t, 1)}
                    disabled={out || count >= Math.min(t.available, MAX_PER_ORDER)}
                    aria-label={`Add one ${t.name} ticket`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/20 dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-5 dark:border-white/10">
        <span className="text-slate-600 dark:text-slate-400">
          Total ({totalCount} {totalCount === 1 ? "ticket" : "tickets"})
        </span>
        <span className="text-2xl font-extrabold text-navy-900 dark:text-white">
          {totalPrice === 0 && totalCount > 0 ? "Free" : formatPrice(totalPrice)}
        </span>
      </div>

      <Button
        size="lg"
        className="mt-5 w-full"
        disabled={soldOut || totalCount === 0}
        onClick={goToCheckout}
      >
        {soldOut ? "Sold out" : totalCount === 0 ? "Select tickets" : "Continue to booking"}
      </Button>
      <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
        Max {MAX_PER_ORDER} tickets per type. Payment is coming in the next phase.
      </p>
    </div>
  );
}