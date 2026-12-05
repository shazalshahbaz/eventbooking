import Container from "../ui/Container.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import Reveal from "../ui/Reveal.jsx";
import Skeleton from "../ui/Skeleton.jsx";
import TrendingItem from "../events/TrendingItem.jsx";
import useFakeLoading from "../../hooks/useFakeLoading.js";
import { events } from "../../data/events.js";

const trending = [...events].sort((a, b) => b.attendees - a.attendees).slice(0, 4);

export default function TrendingEvents() {
  const loading = useFakeLoading(1000);

  return (
    <section id="trending" className="py-20">
      <Container>
        <SectionHeading
          eyebrow="What's hot"
          title="Trending right now"
          subtitle="The events everyone is talking about this week."
        />

        <div className="grid gap-4 lg:grid-cols-2" aria-busy={loading}>
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div
                  key={i}
                  aria-hidden="true"
                  className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-navy-900"
                >
                  <Skeleton className="h-8 w-8" />
                  <Skeleton className="h-16 w-16 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </div>
              ))
            : trending.map((event, i) => (
                <Reveal key={event.id} delay={i * 0.08}>
                  <TrendingItem event={event} rank={i + 1} />
                </Reveal>
              ))}
        </div>
      </Container>
    </section>
  );
}