import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import { downloadExport } from "../../services/admin.service.js";

const reports = [
  { name: "users", title: "Users", text: "Name, email, role, status, join date" },
  { name: "events", title: "Events", text: "Status, category, organizer, tickets sold and capacity" },
  { name: "bookings", title: "Bookings", text: "References, amounts, statuses, attendees" },
  { name: "payments", title: "Payments", text: "Paid bookings with payment status and intent id" },
];

export default function Reports() {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  const go = async (name) => {
    setBusy(name);
    setError("");
    try {
      await downloadExport(name);
    } catch {
      setError("Export failed. Please try again.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Reports</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Download CSV files that open in Excel or Google Sheets.</p>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {reports.map((r) => (
          <div key={r.name} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-navy-900">
            <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">{r.title}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{r.text}</p>
            <Button variant="outline" className="mt-4" disabled={busy === r.name} onClick={() => go(r.name)}>
              {busy === r.name ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} aria-hidden="true" />} Download CSV
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}