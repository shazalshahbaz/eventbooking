import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import Button from "../components/ui/Button.jsx";
import Reveal from "../components/ui/Reveal.jsx";
import EventBanner from "../components/event-detail/EventBanner.jsx";
import EventGallery from "../components/event-detail/EventGallery.jsx";
import OrganizerCard from "../components/event-detail/OrganizerCard.jsx";
import TicketSelector from "../components/event-detail/TicketSelector.jsx";
import RelatedEvents from "../components/event-detail/RelatedEvents.jsx";
import EventDetailSkeleton from "../components/event-detail/EventDetailSkeleton.jsx";
import useEvent from "../hooks/useEvent.js";
import MessageOrganizer from "../components/events/MessageOrganizer.jsx";
import ReviewsSection from "../components/reviews/ReviewsSection.jsx";

export default function EventDetail() {
  const { id } = useParams();
  const { event, related, loading, error, notFound, refetch } = useEvent(id);

  // Naye event par jayein to upar se shuru
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  // Tab ka title
  useEffect(() => {
    if (event) document.title = `${event.title} | Eventify`;
    return () => {
      document.title = "Eventify | Event Booking Platform";
    };
  }, [event]);

  if (loading) return <EventDetailSkeleton />;

  if (notFound) {
    return (
      <Container className="py-16">
        <EmptyState
          title="Event not found"
          text="This event may have been removed or the link is incorrect."
          onAction={() => {}}
        />
        <div className="mt-6 text-center">
          <Button to="/events">Browse all events</Button>
        </div>
      </Container>
    );
  }

  if (error) {
    return (
      <Container className="py-16">
        <ErrorState message={error} onRetry={refetch} />
      </Container>
    );
  }

  return (
    <>
      <EventBanner event={event} />

      <Container className="grid gap-8 py-10 lg:grid-cols-[1fr_24rem] lg:items-start">
                <div className="space-y-10">
          <Reveal>
            <section aria-labelledby="about-title"> ... </section>
          </Reveal>

          <Reveal>
            <EventGallery items={event.gallery} categoryId={event.category} />
          </Reveal>

          <Reveal>
            <OrganizerCard organizer={event.organizer} />
          </Reveal>

          <Reveal>
            <MessageOrganizer event={event} />
          </Reveal>
          
          {/* Yahan naya block */}
          <Reveal>
            <ReviewsSection eventId={event._id} />
          </Reveal>
        </div>

        <aside className="lg:sticky lg:top-24">
          <TicketSelector tickets={event.tickets} soldOut={event.soldOut} eventId={event._id} />
        </aside>
      </Container>

      <RelatedEvents events={related} />
    </>
  );
}