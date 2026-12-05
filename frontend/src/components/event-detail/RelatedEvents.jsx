import Container from "../ui/Container.jsx";
import Reveal from "../ui/Reveal.jsx";
import EventCard from "../events/EventCard.jsx";

export default function RelatedEvents({ events }) {
  if (!events.length) return null;

  return (
    <section className="bg-white py-16 dark:bg-navy-900/40" aria-labelledby="related-title">
      <Container>
        <h2 id="related-title" className="text-2xl font-extrabold text-navy-900 dark:text-white">
          You might also like
        </h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {events.map((event, i) => (
            <Reveal key={event._id} delay={i * 0.07} className="h-full">
              <EventCard event={event} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}