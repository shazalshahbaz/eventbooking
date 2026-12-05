import { ArrowRight } from "lucide-react";
import Container from "../ui/Container.jsx";
import Button from "../ui/Button.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import Reveal from "../ui/Reveal.jsx";
import EventCard from "../events/EventCard.jsx";
import EventCardSkeleton from "../events/EventCardSkeleton.jsx";
import useEvents from "../../hooks/useEvents.js";

const params = { sort: "date", limit: 6 };

export default function FeaturedEvents() {
  const { events, loading, error, refetch } = useEvents(params);

  return (
    <section id="featured" className="bg-white py-20 dark:bg-navy-900/40">
      <Container>
        <SectionHeading
          eyebrow="Don't miss out"
          title="Featured upcoming events"
          subtitle="Hand-picked experiences happening very soon."
          action={
            <Button to="/events" variant="outline">
              View all <ArrowRight size={16} aria-hidden="true" />
            </Button>
          }
        />

        {error ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-500/30 dark:bg-red-500/10">
            <p className="font-semibold text-red-700 dark:text-red-300">Could not load events: {error}</p>
            <Button onClick={refetch} variant="outline" className="mt-4">Try again</Button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy={loading}>
            {loading
              ? Array.from({ length: 6 }).map((_, i) => <EventCardSkeleton key={i} />)
              : events.map((event, i) => (
                  <Reveal key={event._id} delay={(i % 3) * 0.08} className="h-full">
                    <EventCard event={event} />
                  </Reveal>
                ))}
          </div>
        )}
      </Container>
    </section>
  );
}