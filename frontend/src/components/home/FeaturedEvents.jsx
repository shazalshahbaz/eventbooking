import { ArrowRight } from "lucide-react";
import Container from "../ui/Container.jsx";
import Button from "../ui/Button.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import Reveal from "../ui/Reveal.jsx";
import EventCard from "../events/EventCard.jsx";
import EventCardSkeleton from "../events/EventCardSkeleton.jsx";
import useFakeLoading from "../../hooks/useFakeLoading.js";
import { events } from "../../data/events.js";

const featured = events.filter((e) => e.featured);

export default function FeaturedEvents() {
  const loading = useFakeLoading(1200);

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

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy={loading}>
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <EventCardSkeleton key={i} />)
            : featured.map((event, i) => (
                <Reveal key={event.id} delay={(i % 3) * 0.08} className="h-full">
                  <EventCard event={event} />
                </Reveal>
              ))}
        </div>
      </Container>
    </section>
  );
}