import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Skeleton from "../../components/ui/Skeleton.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import { getRevenue } from "../../services/admin.service.js";
import { categoryMap } from "../../data/categories.js";
import { formatPrice } from "../../utils/format.js";

const short = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const axis = { fontSize: 11, fill: "#94a3b8" };
const tip = { borderRadius: 12, fontSize: 12 };

const Panel = ({ title, children }) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-navy-900">
    <h2 className="mb-4 text-lg font-extrabold text-navy-900 dark:text-white">{title}</h2>
    {children}
  </section>
);

export default function Revenue() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    setError("");
    setData(null);
    getRevenue(days).then(setData).catch((e) => setError(e.message));
  };
  useEffect(load, [days]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Revenue</h1>
          {data && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Last {data.days} days: <strong>{formatPrice(data.total)}</strong></p>}
        </div>
        <div role="tablist" aria-label="Period" className="flex gap-2">
          {[7, 30, 90].map((d) => (
            <button key={d} role="tab" aria-selected={days === d} onClick={() => setDays(d)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${days === d ? "bg-brand-600 text-white" : "border border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300"}`}>
              {d} days
            </button>
          ))}
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={load} />
      : !data ? <Skeleton className="h-80 rounded-2xl" />
      : (
        <>
          <Panel title="Revenue over time">
            <div className="h-64 w-full" role="img" aria-label="Revenue over time">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.series} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
                  <XAxis dataKey="date" tickFormatter={short} tick={axis} minTickGap={24} />
                  <YAxis allowDecimals={false} tick={axis} />
                  <Tooltip labelFormatter={short} contentStyle={tip} />
                  <Area type="monotone" dataKey="revenue" name="Revenue (Rs)" stroke="#7c3aed" strokeWidth={2} fill="url(#revFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Panel>

          <div className="grid gap-6 lg:grid-cols-2">
            <Panel title="By category (all time)">
              {data.byCategory.length === 0 ? <p className="text-sm text-slate-500">No paid bookings yet.</p> : (
                <div className="h-56 w-full" role="img" aria-label="Revenue by category">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.byCategory.map((c) => ({ ...c, name: categoryMap[c.category]?.name || c.category }))} margin={{ top: 4, right: 8, left: -8, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
                      <XAxis dataKey="name" tick={axis} />
                      <YAxis allowDecimals={false} tick={axis} />
                      <Tooltip contentStyle={tip} />
                      <Bar dataKey="revenue" name="Revenue (Rs)" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Panel>

            <Panel title="Top organizers">
              {data.topOrganizers.length === 0 ? <p className="text-sm text-slate-500">No data yet.</p> : (
                <ol className="space-y-2">
                  {data.topOrganizers.map((o, i) => (
                    <li key={o.userId} className="flex items-center justify-between gap-3 text-sm">
                      <span className="min-w-0 truncate"><span className="mr-2 font-bold text-brand-600">{i + 1}</span>{o.name || o.email}</span>
                      <span className="shrink-0 font-semibold text-navy-900 dark:text-white">{formatPrice(o.revenue)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </Panel>
          </div>

          <Panel title="Top events">
            {data.topEvents.length === 0 ? <p className="text-sm text-slate-500">No data yet.</p> : (
              <ol className="space-y-2">
                {data.topEvents.map((e, i) => (
                  <li key={e.eventId} className="flex items-center justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate"><span className="mr-2 font-bold text-brand-600">{i + 1}</span>{e.title}</span>
                    <span className="shrink-0 font-semibold text-navy-900 dark:text-white">{formatPrice(e.revenue)} • {e.tickets} tickets</span>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </>
      )}
    </div>
  );
}