import { useCallback, useEffect, useState } from "react";
import { Ticket } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import ConfirmDialog from "../components/ui/ConfirmDialog.jsx";
import Button from "../components/ui/Button.jsx";
import BookingCard from "../components/bookings/BookingCard.jsx";
import { cancelBooking, getMyBookings } from "../services/booking.service.js";

const tabs = [
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
  { id: "cancelled", label: "Cancelled" },
];

const bucket = (b) => {
  if (["cancelled", "expired"].includes(b.status)) return "cancelled";
  const start = b.event?.startDate ? new Date(b.event.startDate) : null;
  return start && start < new Date() ? "past" : "upcoming";
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("upcoming");
  const [target, setTarget] = useState(null); // cancel ke liye
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  const load = useCallback(() => {
    setLoading(true);
    setError("");
    getMyBookings()
      .then(setBookings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  const confirmCancel = async () => {
    setBusy(true);
    setActionError("");
    try {
      await cancelBooking(target._id);
      setTarget(null);
      load();
    } catch (err) {
      setActionError(err.message);
      setTarget(null);
    } finally {
      setBusy(false);
    }
  };

  const shown = bookings.filter((b) => bucket(b) === tab);
  const counts = Object.fromEntries(tabs.map((t) => [t.id, bookings.filter((b) => bucket(b) === t.id).length]));

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">My bookings</h1>

      <div role="tablist" aria-label="Booking filter" className="mt-6 flex gap-2 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === t.id
                ? "bg-brand-600 text-white"
                : "border border-slate-200 text-slate-600 hover:bg-brand-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
            }`}
          >
            {t.label} ({counts[t.id]})
          </button>
        ))}
      </div>

      {actionError && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {actionError}
        </p>
      )}

      <div className="mt-6">
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : loading ? (
          <div className="grid gap-4 lg:grid-cols-2" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}
          </div>
        ) : shown.length === 0 ? (
          <EmptyState
            title={`No ${tab} bookings`}
            text={tab === "upcoming" ? "Find an event you love and book your tickets." : "Nothing to show here yet."}
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {shown.map((b) => <BookingCard key={b._id} booking={b} onCancel={setTarget} />)}
          </div>
        )}
        {tab === "upcoming" && !loading && !error && shown.length === 0 && (
          <div className="mt-6 text-center">
            <Button to="/events"><Ticket size={16} aria-hidden="true" /> Browse events</Button>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!target}
        title="Cancel this booking?"
        text={
          target?.status === "confirmed" && target?.total > 0
            ? "Your tickets will be released and your payment will be refunded."
            : "Your tickets will be released."
        }
        confirmLabel="Yes, cancel"
        busy={busy}
        onConfirm={confirmCancel}
        onClose={() => setTarget(null)}
      />
    </Container>
  );
}