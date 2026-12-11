import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarRange, DollarSign, Ticket, Users } from "lucide-react";
import StatCard from "../../components/organizer/StatCard.jsx";
import Skeleton from "../../components/ui/Skeleton.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import { getAdminStats } from "../../services/admin.service.js";
import { formatDate, formatPrice } from "../../utils/format.js";

const short = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const axis = { fontSize: 11, fill: "#94a3b8" };

const Panel = ({ title, children }) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-navy-900">
    <h2 className="mb-4 text-lg font-extrabold text-navy-900 dark:text-white">{title}</h2>
    {children}
  </section>
);

export default function Overview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    setError("");
    setData(null);
    getAdminStats().then(setData).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) {
    return (
      <div className="space-y-6" aria-busy="true">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }

  const totalUsers = data.users.customer + data.users.organizer + data.users.admin;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Platform overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Users" value={totalUsers}
          hint={`${data.users.organizer} organizers, ${data.users.suspended} suspended`} />
        <StatCard icon={CalendarRange} label="Events" value={data.events.published}
          hint={`${data.events.draft} draft, ${data.events.cancelled} cancelled`} />
        <StatCard icon={Ticket} label="Tickets sold" value={data.ticketsSold}
          hint={`${data.bookings.confirmed} confirmed bookings`} />
        <StatCard icon={DollarSign} label="Revenue" value={formatPrice(data.revenue)} hint="Confirmed bookings" />
      </div>

      <Panel title="Revenue, last 30 days">
        <div className="h-64 w-full" role="img" aria-label="Revenue over the last 30 days">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.series} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <defs>
                <linearGradient id="adminRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
              <XAxis dataKey="date" tickFormatter={short} tick={axis} minTickGap={24} />
              <YAxis allowDecimals={false} tick={axis} />
              <Tooltip labelFormatter={short} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
              <Area type="monotone" dataKey="revenue" name="Revenue (Rs)" stroke="#7c3aed" strokeWidth={2} fill="url(#adminRev)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="New users, last 30 days">
          <div className="h-56 w-full" role="img" aria-label="New users per day">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.series} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
                <XAxis dataKey="date" tickFormatter={short} tick={axis} minTickGap={24} />
                <YAxis allowDecimals={false} tick={axis} />
                <Tooltip labelFormatter={short} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="users" name="New users" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Recent users">
          <ul className="divide-y divide-slate-100 dark:divide-white/10">
            {data.recentUsers.map((u) => (
              <li key={u._id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-navy-900 dark:text-white">{u.name}</p>
                  <p className="truncate text-xs text-slate-500">{u.email}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-bold capitalize text-brand-600 dark:text-brand-400">{u.role}</p>
                  <p className="text-xs text-slate-500">{formatDate(u.createdAt)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}