import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import Skeleton from "../../components/ui/Skeleton.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import Button from "../../components/ui/Button.jsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import EventStatusBadge from "../../components/organizer/EventStatusBadge.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import { deleteEvent, getMyEvents, setEventStatus } from "../../services/organizer.service.js";
import { formatDateTime, formatPrice } from "../../utils/format.js";
import { useToast } from "../../context/ToastContext.jsx";

const tabs = [
  { id: "", label: "All" },
  { id: "draft", label: "Draft" },
  { id: "pending_review", label: "In review" },
  { id: "published", label: "Published" },
  { id: "rejected", label: "Rejected" },
  { id: "cancelled", label: "Cancelled" },
];

export default function MyEvents() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const search = useDebounce(query, 400);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [action, setAction] = useState(null); // { type, event }
  const [busy, setBusy] = useState(false);
    const toast = useToast();

  const load = useCallback(() => {
    setError("");
    getMyEvents({ status, search, page, limit: 8 })
      .then(setData)
      .catch((e) => setError(e.message));
  }, [status, search, page]);

  useEffect(load, [load]);
  useEffect(() => setPage(1), [status, search]);

  const run = async (type, event) => {
    setBusy(true);
    setNotice("");
    try {
      if (type === "delete") await deleteEvent(event._id);
      else await setEventStatus(event._id, type);
      setAction(null);
      load();
            toast.success(type === "delete" ? "Event deleted" : "Event updated");
    } catch (e) {
      setNotice(e.message);
      setAction(null);
    } finally {
      setBusy(false);
    }
          toast.error(e.message);
  };

  const dialog = {
    cancelled: { title: "Cancel this event?", text: "New bookings will stop. This cannot be undone.", label: "Yes, cancel event" },
    delete: { title: "Delete this event?", text: "It will be removed permanently.", label: "Yes, delete" },
  }[action?.type];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">My events</h1>
        <Button to="/organizer/events/new"><Plus size={16} aria-hidden="true" /> New event</Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Status filter" className="flex gap-2 overflow-x-auto">
          {tabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={status === t.id} onClick={() => setStatus(t.id)}
              className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold ${
                status === t.id ? "bg-brand-600 text-white" : "border border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300"
              }`}>
              {t.label}{data && t.id ? ` (${data.counts[t.id]})` : ""}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-navy-900">
          <Search size={16} className="text-brand-600" aria-hidden="true" />
          <span className="sr-only">Search my events</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search..."
            className="bg-transparent text-sm outline-none dark:text-white" />
        </label>
      </div>

      {notice && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{notice}</p>
      )}

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !data ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
        </div>
      ) : data.events.length === 0 ? (
        <EmptyState title="No events here" text="Click New event to create your first one." />
      ) : (
        <>
          <ul className="space-y-3">
            {data.events.map((e) => (
              <li key={e._id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-navy-900">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-navy-900 dark:text-white">
                      {e.status === "published" ? (
                        <Link to={`/events/${e._id}`} className="hover:text-brand-600">{e.title}</Link>
                      ) : e.title}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {formatDateTime(e.startDate)} • {e.city} • from {formatPrice(e.startingPrice)} • {e.ticketsSold} sold
                    </p>
                      {e.reviewNote && ["rejected", "cancelled"].includes(e.status) && (
                      <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">Admin note: {e.reviewNote}</p>
                    )}
                  </div>
                  <EventStatusBadge status={e.status} />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
{!["cancelled", "pending_review"].includes(e.status) && <Button to={`/organizer/events/${e._id}/edit`} variant="outline">Edit</Button>}                  <Button to={`/organizer/events/${e._id}/attendees`} variant="ghost">Attendees</Button>
{["draft", "rejected"].includes(e.status) && (
  <Button variant="outline" onClick={() => run("pending_review", e)} disabled={busy}>Submit for review</Button>
)}
{e.status === "pending_review" && (
  <Button variant="ghost" onClick={() => run("draft", e)} disabled={busy}>Withdraw</Button>
)}                  {e.status === "published" && e.ticketsSold === 0 && (
                    <Button variant="ghost" onClick={() => run("draft", e)} disabled={busy}>Unpublish</Button>
                  )}
                  {e.status !== "cancelled" && (
                    <Button variant="ghost" className="!text-red-600" onClick={() => setAction({ type: "cancelled", event: e })}>Cancel event</Button>
                  )}
                  <Button variant="ghost" className="!text-red-600" onClick={() => setAction({ type: "delete", event: e })}>Delete</Button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={!!action}
        title={dialog?.title}
        text={dialog?.text}
        confirmLabel={dialog?.label}
        cancelLabel="No, go back"
        busy={busy}
        onConfirm={() => run(action.type, action.event)}
        onClose={() => setAction(null)}
      />
    </div>
  );
}