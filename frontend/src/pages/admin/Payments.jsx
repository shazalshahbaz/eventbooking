import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, RotateCcw, XCircle } from "lucide-react";
import Skeleton from "../../components/ui/Skeleton.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import { getPaymentOverview } from "../../services/admin.service.js";
import { formatDateTime, formatPrice } from "../../utils/format.js";

const cards = [
  { key: "succeeded", label: "Succeeded", icon: CheckCircle2, color: "text-teal-500" },
  { key: "refunded", label: "Refunded", icon: RotateCcw, color: "text-brand-500" },
  { key: "failed", label: "Failed", icon: XCircle, color: "text-red-500" },
  { key: "refundFailed", label: "Refund failed", icon: AlertTriangle, color: "text-amber-500" },
  { key: "awaiting", label: "Awaiting payment", icon: Clock, color: "text-slate-400" },
];

export default function Payments() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    setError("");
    setData(null);
    getPaymentOverview().then(setData).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Payments</h1>

      {!data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {cards.map(({ key, label, icon: Icon, color }) => (
              <div key={key} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-navy-900">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">{label}</p>
                  <Icon size={20} className={color} aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-navy-900 dark:text-white">{formatPrice(data[key].amount)}</p>
                <p className="mt-1 text-xs text-slate-500">{data[key].count} booking(s)</p>
              </div>
            ))}
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-navy-900">
            <h2 className="mb-3 text-lg font-extrabold text-navy-900 dark:text-white">Recent payment activity</h2>
            {data.recent.length === 0 ? (
              <p className="text-sm text-slate-500">No payments yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-white/10">
                {data.recent.map((r) => (
                  <li key={r._id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy-900 dark:text-white">{r.eventTitle}</p>
                      <p className="font-mono text-xs text-slate-500">{r.reference} • {formatDateTime(r.updatedAt)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-navy-900 dark:text-white">{formatPrice(r.total)}</p>
                      <p className="text-xs text-slate-500">{r.payment?.status}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}