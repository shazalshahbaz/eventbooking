import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import Skeleton from "../../components/ui/Skeleton.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import Button from "../../components/ui/Button.jsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import StatusBadge from "../../components/bookings/StatusBadge.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import { adminCancelBooking, getAdminBookings } from "../../services/admin.service.js";
import { formatDateTime, formatPrice } from "../../utils/format.js";

const select = "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none dark:border-white/10 dark:bg-navy-900 dark:text-white";

export default function Bookings() {
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [query, setQuery] = useState("");
  const search = useDebounce(query, 400);
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError("");
    getAdminBookings({ status, payment, search, page, limit: 12 }).then(setData).catch((e) => setError(e.message));
  }, [status, payment, search, page]);

  useEffect(load, [load]);
  useEffect(() => setPage(1), [status, payment, search]);

  const cancel = async () => {
    setBusy(true);
    setNotice("");
    try {
      await adminCancelBooking(target._id, "Cancelled by admin");
      setTarget(null);
      load();
    } catch (e) {
      setNotice(e.message);
      setTarget(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Bookings</h1>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-navy-900">
          <Search size={16} className="text-brand-600" aria-hidden="true" />
          <span className="sr-only">Search bookings</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Reference, event, attendee..."
            className="bg-transparent text-sm outline-none dark:text-white" />
        </label>
        <label className="sr-only" htmlFor="b-status">Booking status</label>
        <select id="b-status" className={select} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Any status</option>
          {["pending", "confirmed", "cancelled", "expired"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <label className="sr-only" htmlFor="b-pay">Payment status</label>
        <select id="b-pay" className={select} value={payment} onChange={(e) => setPayment(e.target.value)}>
          <option value="">Any payment</option>
          {["succeeded", "refunded", "failed", "refund_failed", "not_required", "none"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {notice && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{notice}</p>}

      {error ? <ErrorState message={error} onRetry={load} />
      : !data ? <div className="space-y-3" aria-busy="true">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
      : data.bookings.length === 0 ? <EmptyState title="No bookings found" text="Try changing the filters." />
      : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-navy-900">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Bookings</caption>
              <thead className="text-xs uppercase text-slate-500 dark:text-slate-400">
                <tr>{["Booking", "Customer", "Amount", "Status", "Payment", ""].map((h, i) => <th key={i} scope="col" className="px-4 py-3">{h}</th>)}</tr>
              </thead>
              <tbody className="text-slate-700 dark:text-slate-300">
                {data.bookings.map((b) => (
                  <tr key={b._id} className="border-t border-slate-100 dark:border-white/10">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-900 dark:text-white">{b.eventTitle}</p>
                      <p className="font-mono text-xs text-slate-500">{b.reference} • {b.quantity} x {b.ticketName} • {formatDateTime(b.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{b.attendee.name}</p>
                      <p className="text-xs text-slate-500">{b.attendee.email}</p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">{formatPrice(b.total)}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3 text-xs">{b.payment?.status}</td>
                    <td className="px-4 py-3">
                      {["pending", "confirmed"].includes(b.status) && (
                        <Button variant="ghost" className="!text-red-600" onClick={() => setTarget(b)}>Cancel</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={!!target} title={`Cancel ${target?.reference}?`}
        text={target?.payment?.status === "succeeded" ? "Tickets are released and the payment is refunded." : "Tickets are released."}
        confirmLabel="Yes, cancel" cancelLabel="No, go back" busy={busy} onConfirm={cancel} onClose={() => setTarget(null)}
      />
    </div>
  );
}