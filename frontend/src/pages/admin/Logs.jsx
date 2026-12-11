import { useCallback, useEffect, useState } from "react";
import Skeleton from "../../components/ui/Skeleton.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import { getAuditLogs } from "../../services/admin.service.js";
import { formatDateTime } from "../../utils/format.js";

const select = "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none dark:border-white/10 dark:bg-navy-900 dark:text-white";

export default function Logs() {
  const [targetType, setTargetType] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    getAuditLogs({ targetType, page, limit: 15 }).then(setData).catch((e) => setError(e.message));
  }, [targetType, page]);

  useEffect(load, [load]);
  useEffect(() => setPage(1), [targetType]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Activity logs</h1>
        <label className="sr-only" htmlFor="l-type">Target type</label>
        <select id="l-type" className={select} value={targetType} onChange={(e) => setTargetType(e.target.value)}>
          <option value="">All types</option>
          {["user", "event", "booking", "category"].map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      {error ? <ErrorState message={error} onRetry={load} />
      : !data ? <div className="space-y-3" aria-busy="true">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
      : data.logs.length === 0 ? <EmptyState title="No activity yet" text="Admin actions will be recorded here." />
      : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-navy-900">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Admin activity</caption>
              <thead className="text-xs uppercase text-slate-500 dark:text-slate-400">
                <tr>{["When", "Admin", "Action", "Target", "Reason"].map((h) => <th key={h} scope="col" className="px-4 py-3">{h}</th>)}</tr>
              </thead>
              <tbody className="text-slate-700 dark:text-slate-300">
                {data.logs.map((l) => (
                  <tr key={l._id} className="border-t border-slate-100 dark:border-white/10">
                    <td className="whitespace-nowrap px-4 py-3">{formatDateTime(l.createdAt)}</td>
                    <td className="px-4 py-3 text-xs">{l.adminEmail}</td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-brand-600 dark:text-brand-400">{l.action}</td>
                    <td className="px-4 py-3">{l.targetLabel || l.targetId}</td>
                    <td className="px-4 py-3 text-xs">{l.reason || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}