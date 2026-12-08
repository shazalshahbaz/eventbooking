import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Download, Loader2, Search } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import Skeleton from "../../components/ui/Skeleton.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import StatCard from "../../components/organizer/StatCard.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import { Banknote, ScanLine, Ticket, TrendingUp } from "lucide-react";
import {
  downloadAttendeesCsv, getAttendees, getEventAnalytics, setCheckIn,
} from "../../services/organizer.service.js";
import { formatDateTime, formatPrice } from "../../utils/format.js";

export default function Attendees() {
  const { id } = useParams();
  const [info, setInfo] = useState(null); // { event, summary, tickets }
  const [data, setData] = useState(null);
  const [query, setQuery] = useState("");
  const search = useDebounce(query, 400);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [exporting, setExporting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const loadInfo = useCallback(() => {
    getEventAnalytics(id).then(setInfo).catch((e) => setError(e.message));
  }, [id]);

  const loadList = useCallback(() => {
    getAttendees(id, { search, page, limit: 15 }).then(setData).catch((e) => setError(e.message));
  }, [id, search, page]);

  useEffect(loadInfo, [loadInfo]);
  useEffect(loadList, [loadList]);
  useEffect(() => setPage(1), [search]);

  const toggle = async (a) => {
    setBusyId(a.bookingId);
    setNotice("");
    try {
      await setCheckIn(id, a.bookingId, !a.checkedInAt);
      loadList();
      loadInfo();
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const exportCsv = async () => {
    setExporting(true);
    setNotice("");
    try {
      await downloadAttendeesCsv(id);
    } catch (e) {
      setNotice("Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  if (error) return <ErrorState message={error} onRetry={() => { setError(""); loadInfo(); loadList(); }} />;

  const s = info?.summary;

  return (
    <div className="space-y-6">
      <div>
        <Link to="/organizer/events" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">
          <ArrowLeft size={16} aria-hidden="true" /> My events
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">
            Attendees{info ? `: ${info.event.title}` : ""}
          </h1>
          <Button onClick={exportCsv} variant="outline" disabled={exporting}>
            {exporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} aria-hidden="true" />} Export CSV
          </Button>
        </div>
      </div>

      {!s ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Ticket} label="Tickets sold" value={`${s.ticketsSold} / ${s.capacity}`} />
          <StatCard icon={TrendingUp} label="Sell-through" value={`${s.sellThrough}%`} />
          <StatCard icon={Banknote} label="Revenue" value={formatPrice(s.revenue)} />
          <StatCard icon={ScanLine} label="Checked in" value={s.checkedIn} hint="Tickets" />
        </div>
      )}

      {info && (
        <section className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-navy-900">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Sales by ticket type</caption>
            <thead className="text-xs uppercase text-slate-500 dark:text-slate-400">
              <tr>
                {["Ticket", "Price", "Sold", "Held", "Available", "Revenue"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="text-slate-700 dark:text-slate-300">
              {info.tickets.map((t) => (
                <tr key={t.ticketId} className="border-t border-slate-100 dark:border-white/10">
                  <th scope="row" className="px-4 py-3 font-semibold text-navy-900 dark:text-white">{t.name}</th>
                  <td className="px-4 py-3">{formatPrice(t.price)}</td>
                  <td className="px-4 py-3">{t.sold}</td>
                  <td className="px-4 py-3">{t.held}</td>
                  <td className="px-4 py-3">{t.available}</td>
                  <td className="px-4 py-3">{formatPrice(t.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <label className="flex max-w-md items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-navy-900">
        <Search size={16} className="text-brand-600" aria-hidden="true" />
        <span className="sr-only">Search attendees</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Name, email or reference..." className="w-full bg-transparent text-sm outline-none dark:text-white" />
      </label>

      {notice && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{notice}</p>
      )}

      {!data ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
        </div>
      ) : data.attendees.length === 0 ? (
        <EmptyState title="No attendees yet" text={search ? "No attendee matches your search." : "Confirmed bookings will appear here."} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-navy-900">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Attendee list</caption>
              <thead className="text-xs uppercase text-slate-500 dark:text-slate-400">
                <tr>
                  {["Attendee", "Ticket", "Qty", "Booked", "Check-in"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-slate-700 dark:text-slate-300">
                {data.attendees.map((a) => (
                  <tr key={a.bookingId} className="border-t border-slate-100 dark:border-white/10">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-900 dark:text-white">{a.name}</p>
                      <p className="text-xs text-slate-500">{a.email} • {a.reference}</p>
                    </td>
                    <td className="px-4 py-3">{a.ticketName}</td>
                    <td className="px-4 py-3">{a.quantity}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatDateTime(a.bookedAt)}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggle(a)}
                        disabled={busyId === a.bookingId}
                        aria-pressed={!!a.checkedInAt}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          a.checkedInAt
                            ? "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300"
                            : "border border-slate-300 text-slate-600 hover:bg-brand-50 dark:border-white/20 dark:text-slate-300 dark:hover:bg-white/10"
                        }`}
                      >
                        {a.checkedInAt && <CheckCircle2 size={14} aria-hidden="true" />}
                        {a.checkedInAt ? "Checked in" : "Check in"}
                      </button>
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