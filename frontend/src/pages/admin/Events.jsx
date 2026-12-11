import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import Skeleton from "../../components/ui/Skeleton.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import Button from "../../components/ui/Button.jsx";
import ReasonDialog from "../../components/ui/ReasonDialog.jsx";
import EventStatusBadge from "../../components/organizer/EventStatusBadge.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import { approveEvent, getAdminEvents, rejectEvent, takedownEvent } from "../../services/admin.service.js";
import { formatDateTime } from "../../utils/format.js";

const tabs = [
  { id: "pending_review", label: "Needs review" },
  { id: "", label: "All" },
  { id: "published", label: "Published" },
  { id: "rejected", label: "Rejected" },
  { id: "cancelled", label: "Cancelled" },
];

export default function Events() {
  const [status, setStatus] = useState("pending_review");
  const [query, setQuery] = useState("");
  const search = useDebounce(query, 400);
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [dialog, setDialog] = useState(null); // { type: reject|takedown, event }
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError("");
    getAdminEvents({ status, search, page, limit: 10 }).then(setData).catch((e) => setError(e.message));
  }, [status, search, page]);

  useEffect(load, [load]);
  useEffect(() => setPage(1), [status, search]);

  const run = async (fn) => {
    setBusy(true);
    setNotice("");
    try {
      await fn();
      setDialog(null);
      load();
    } catch (e) {
      setNotice(e.message);
      setDialog(null);
    } finally {
      setBusy(false);
    }
  };

  const copy = {
    reject: { title: "Reject this event?", text: "The organizer can edit and submit it again.", label: "Reject event" },
    takedown: { title: "Take down this event?", text: "It will be cancelled and all paid bookings refunded.", label: "Take down" },
  }[dialog?.type];

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Events</h1>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Status filter" className="flex gap-2 overflow-x-auto">
          {tabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={status === t.id} onClick={() => setStatus(t.id)}
              className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold ${
                status === t.id ? "bg-brand-600 text-white" : "border border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300"}`}>
              {t.label}{data && t.id ? ` (${data.counts[t.id]})` : ""}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-navy-900">
          <Search size={16} className="text-brand-600" aria-hidden="true" />
          <span className="sr-only">Search events</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..."
            className="bg-transparent text-sm outline-none dark:text-white" />
        </label>
      </div>

      {notice && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{notice}</p>}

      {error ? <ErrorState message={error} onRetry={load} />
      : !data ? <div className="space-y-3" aria-busy="true">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      : data.events.length === 0 ? <EmptyState title="Nothing here" text="No events match this filter." />
      : (
        <>
          <ul className="space-y-3">
            {data.events.map((e) => (
              <li key={e._id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-navy-900">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-navy-900 dark:text-white">
                      {e.status === "published" ? <Link to={`/events/${e._id}`} className="hover:text-brand-600">{e.title}</Link> : e.title}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {formatDateTime(e.startDate)} • {e.city} • {e.owner?.name || "Unknown"} ({e.owner?.email})
                      {e.owner?.organizerVerified && " • verified"} • {e.ticketsSold} sold
                    </p>
                    {e.reviewNote && <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">Note: {e.reviewNote}</p>}
                  </div>
                  <EventStatusBadge status={e.status} />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {e.status === "pending_review" && (
                    <>
                      <Button disabled={busy} onClick={() => run(() => approveEvent(e._id))}>Approve</Button>
                      <Button variant="outline" disabled={busy} onClick={() => setDialog({ type: "reject", event: e })}>Reject</Button>
                    </>
                  )}
                  {e.status !== "cancelled" && (
                    <Button variant="ghost" className="!text-red-600" disabled={busy} onClick={() => setDialog({ type: "takedown", event: e })}>Take down</Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
        </>
      )}

      <ReasonDialog
        open={!!dialog} title={copy?.title} text={copy?.text} confirmLabel={copy?.label} busy={busy}
        onConfirm={(reason) => run(() => (dialog.type === "reject" ? rejectEvent(dialog.event._id, reason) : takedownEvent(dialog.event._id, reason)))}
        onClose={() => setDialog(null)}
      />
    </div>
  );
}