import { useCallback, useEffect, useState } from "react";
import { BadgeCheck, Search } from "lucide-react";
import Skeleton from "../../components/ui/Skeleton.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import Button from "../../components/ui/Button.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import { getOrganizers, setOrganizerVerified } from "../../services/admin.service.js";
import { formatPrice } from "../../utils/format.js";

export default function Organizers() {
  const [query, setQuery] = useState("");
  const search = useDebounce(query, 400);
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    setError("");
    getOrganizers({ search, page, limit: 12 }).then(setData).catch((e) => setError(e.message));
  }, [search, page]);

  useEffect(load, [load]);
  useEffect(() => setPage(1), [search]);

  const toggle = async (o) => {
    setBusyId(o._id);
    setNotice("");
    try {
      await setOrganizerVerified(o._id, !o.organizerVerified);
      load();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Organizers</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Verified organizers publish events without waiting for review.
        </p>
      </div>

      <label className="flex max-w-md items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-navy-900">
        <Search size={16} className="text-brand-600" aria-hidden="true" />
        <span className="sr-only">Search organizers</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or email..."
          className="w-full bg-transparent text-sm outline-none dark:text-white" />
      </label>

      {notice && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{notice}</p>
      )}

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !data ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
        </div>
      ) : data.organizers.length === 0 ? (
        <EmptyState title="No organizers found" text="Organizers appear here after they register." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-navy-900">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Organizers</caption>
              <thead className="text-xs uppercase text-slate-500 dark:text-slate-400">
                <tr>
                  {["Organizer", "Events", "Tickets sold", "Revenue", "Verified"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-slate-700 dark:text-slate-300">
                {data.organizers.map((o) => (
                  <tr key={o._id} className="border-t border-slate-100 dark:border-white/10">
                    <td className="px-4 py-3">
                      <p className="flex items-center gap-1.5 font-semibold text-navy-900 dark:text-white">
                        {o.name}
                        {o.organizerVerified && <BadgeCheck size={16} className="text-teal-500" aria-label="Verified" />}
                      </p>
                      <p className="text-xs text-slate-500">{o.email}{o.status === "suspended" && " • suspended"}</p>
                    </td>
                    <td className="px-4 py-3">{o.eventsCount}</td>
                    <td className="px-4 py-3">{o.ticketsSold}</td>
                    <td className="px-4 py-3">{formatPrice(o.revenue)}</td>
                    <td className="px-4 py-3">
                      <Button variant={o.organizerVerified ? "ghost" : "outline"} disabled={busyId === o._id} onClick={() => toggle(o)}>
                        {o.organizerVerified ? "Remove" : "Verify"}
                      </Button>
                    </td>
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