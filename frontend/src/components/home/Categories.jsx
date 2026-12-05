import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../ui/Container.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import Reveal from "../ui/Reveal.jsx";
import { categories } from "../../data/categories.js";
import { getFilterOptions } from "../../services/event.service.js";

export default function Categories() {
  const [counts, setCounts] = useState({});

  useEffect(() => {
    getFilterOptions()
      .then((data) => setCounts(Object.fromEntries(data.categories.map((c) => [c.id, c.count]))))
      .catch(() => {}); // ginti na aaye to bhi cards dikhte rahein
  }, []);

  return (
    <section id="categories" className="py-20">
      <Container>
        <SectionHeading
          eyebrow="Browse by interest"
          title="Popular categories"
          subtitle="Whatever you are into, there is an event waiting for you."
        />

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {categories.map((c, i) => {
            const Icon = c.icon;
            const count = counts[c.id];
            return (
              <Reveal key={c.id} delay={(i % 4) * 0.07} className="h-full">
                <Link
                  to={`/events?category=${c.id}`}
                  className="group flex h-full flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-brand-400 hover:shadow-lg hover:shadow-brand-600/10 dark:border-white/10 dark:bg-navy-900"
                >
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${c.gradient} text-white shadow-lg transition duration-300 group-hover:scale-110`}
                  >
                    <Icon size={26} aria-hidden="true" />
                  </span>
                  <span className="mt-4 font-bold text-navy-900 dark:text-white">{c.name}</span>
                  <span className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    {count === undefined ? "Explore" : `${count} ${count === 1 ? "event" : "events"}`}
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}