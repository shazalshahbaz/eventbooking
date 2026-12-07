import { bookingStatus } from "../../utils/format.js";

export default function StatusBadge({ status }) {
  const s = bookingStatus[status] || { label: status, style: "bg-slate-100 text-slate-600" };
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${s.style}`}>{s.label}</span>
  );
}