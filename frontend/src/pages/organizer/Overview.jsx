import { useEffect, useState } from "react";
import { BarChart3, DollarSign, Plus, Ticket, Users } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import Skeleton from "../../components/ui/Skeleton.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import StatCard from "../../components/organizer/StatCard.jsx";
import SalesChart from "../../components/organizer/SalesChart.jsx";
import TopEventsChart from "../../components/organizer/TopEventsChart.jsx";
import { getOverview } from "../../services/organizer.service.js";
import { formatPrice } from "../../utils/format.js";

const Panel = ({ title, children }) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-navy-900">
    <h2 className="mb-4 text-lg font-extrabold text-navy-900 dark:text-white">{title}</h2>
    {children}
  </section>
);

export default function Overview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [metric, setMetric] = useState("tickets");

  const load = () => {
    setError("");
    setData(null);
    getOverview().then(setData).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Overview</h1>
        <Button to="/organizer/events"><Plus size={16} aria-hidden="true" /> Manage events</Button>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !data ? (
        <div className="space-y-6" aria-busy="true">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={DollarSign} label="Revenue" value={formatPrice(data.totals.revenue)} hint="Confirmed bookings" />
            <StatCard icon={Ticket} label="Tickets sold" value={data.totals.ticketsSold} />
            <StatCard icon={BarChart3} label="Bookings" value={data.totals.bookings}
              hint={`${data.events.published} published, ${data.events.draft} draft`} />
            <StatCard icon={Users} label="Attendees" value={data.totals.attendees} hint="Unique emails" />
          </div>

          <Panel title="Last 30 days">
            <div role="tablist" aria-label="Chart metric" className="mb-3 flex gap-2">
              {[["tickets", "Tickets"], ["revenue", "Revenue"]].map(([id, label]) => (
                <button key={id} role="tab" aria-selected={metric === id} onClick={() => setMetric(id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    metric === id ? "bg-brand-600 text-white" : "border border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300"
                  }`}>
                  {label}
                </button>
              ))}
            </div>
            <SalesChart data={data.series} metric={metric} label={metric === "tickets" ? "Tickets" : "Revenue (Rs)"} />
          </Panel>

          <Panel title="Top events">
            {data.topEvents.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">No confirmed bookings yet.</p>
            ) : (
              <TopEventsChart data={data.topEvents} />
            )}
          </Panel>
        </>
      )}
    </div>
  );
}