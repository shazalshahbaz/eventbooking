import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const short = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export default function SalesChart({ data, metric = "tickets", label }) {
  return (
    <div className="h-64 w-full" role="img" aria-label={`${label} over the last 30 days`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="fillBrand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.25} />
          <XAxis dataKey="date" tickFormatter={short} tick={{ fontSize: 11, fill: "#94a3b8" }} minTickGap={24} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
          <Tooltip labelFormatter={short} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
          <Area type="monotone" dataKey={metric} name={label} stroke="#7c3aed" strokeWidth={2} fill="url(#fillBrand)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}