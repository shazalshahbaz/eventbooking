import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EventCard from "../components/events/EventCard.jsx";
import EventCardSkeleton from "../components/events/EventCardSkeleton.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { getSavedEvents } from "../services/wishlist.service.js";

export default function Saved() {
  const { ids } = useWishlist();
  const [events, setEvents] = useState(null);
  const [error, setError] = useState("");

  const load = () => {
    setError("");
    getSavedEvents().then(setEvents).catch((e) => setError(e.message));
  };
  useEffect(load, []);

  // Dil dabane se unsave ho to card list se bhi hat jaye
  const shown = events?.filter((e) => ids.has(e._id));

  return (
    <Container className="py-10">
      <h1 className="flex items-center gap-2 text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">
        <Heart className="text-brand-600" aria-hidden="true" /> Saved events
      </h1>

      <div className="mt-8">
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : !events ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, i) => <EventCardSkeleton key={i} />)}
          </div>
        ) : shown.length === 0 ? (
          <>
            <EmptyState title="Nothing saved yet" text="Tap the heart on any event to keep it here for later." />
            <div className="mt-6 text-center"><Button to="/events">Browse events</Button></div>
          </>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((e) => <EventCard key={e._id} event={e} />)}
          </div>
        )}
      </div>
    </Container>
  );
}