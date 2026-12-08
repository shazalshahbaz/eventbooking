import { Plus, Trash2 } from "lucide-react";
import Button from "../ui/Button.jsx";

const input =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-white/15 dark:bg-navy-950 dark:text-white";

export const emptyTicket = () => ({ name: "", description: "", price: "0", capacity: "50", sold: 0 });

export default function TicketFields({ tickets, onChange, errors = {} }) {
  const update = (i, field, value) =>
    onChange(tickets.map((t, idx) => (idx === i ? { ...t, [field]: value } : t)));
  const remove = (i) => onChange(tickets.filter((_, idx) => idx !== i));

  return (
    <fieldset>
      <legend className="mb-1 text-lg font-extrabold text-navy-900 dark:text-white">Ticket types</legend>
      <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">Price 0 means a free ticket. Add up to 10 types.</p>

      <ul className="space-y-4">
        {tickets.map((t, i) => {
          const locked = t.sold > 0; // bik chuki: hata nahi sakte, quantity sold se kam nahi
          return (
            <li key={t._id || `new-${i}`} className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Name
                  <input className={`${input} mt-1`} value={t.name} maxLength={40}
                    onChange={(e) => update(i, "name", e.target.value)} placeholder="Standard" />
                </label>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Description (optional)
                  <input className={`${input} mt-1`} value={t.description} maxLength={120}
                    onChange={(e) => update(i, "description", e.target.value)} placeholder="General admission" />
                </label>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Price (Rs)
                  <input className={`${input} mt-1`} type="number" min="0" inputMode="numeric" value={t.price}
                    onChange={(e) => update(i, "price", e.target.value)} />
                </label>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Quantity{locked ? ` (min ${t.sold})` : ""}
                  <input className={`${input} mt-1`} type="number" min={Math.max(t.sold, 1)} inputMode="numeric" value={t.capacity}
                    onChange={(e) => update(i, "capacity", e.target.value)} />
                </label>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {locked ? `${t.sold} sold or held, cannot be removed` : ""}
                </p>
                <Button type="button" variant="ghost" className="!text-red-600" onClick={() => remove(i)}
                  disabled={locked || tickets.length === 1} aria-label={`Remove ticket type ${t.name || i + 1}`}>
                  <Trash2 size={16} aria-hidden="true" /> Remove
                </Button>
              </div>
              {errors[i] && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{errors[i]}</p>}
            </li>
          );
        })}
      </ul>

      <Button type="button" variant="outline" className="mt-4" onClick={() => onChange([...tickets, emptyTicket()])}
        disabled={tickets.length >= 10}>
        <Plus size={16} aria-hidden="true" /> Add ticket type
      </Button>
    </fieldset>
  );
}