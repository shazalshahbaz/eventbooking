import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Ticket } from "lucide-react";
import Container from "../ui/Container.jsx";
import Button from "../ui/Button.jsx";
import SearchBar from "./SearchBar.jsx";

const words = [
  { text: "Discover" },
  { text: "unforgettable", accent: true },
  { text: "events" },
  { text: "near" },
  { text: "you" },
];

const stats = [
  { value: "2,000+", label: "Events every month" },
  { value: "50K+", label: "Happy attendees" },
  { value: "300+", label: "Trusted organizers" },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-[#2a1466] pb-24 pt-20 text-white sm:pt-28">
      {/* Background effects: sirf sajawat, screen reader inhein ignore karta hai */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand-600/40 blur-3xl"
          animate={{ y: [0, 30, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-teal-500/30 blur-3xl"
          animate={{ y: [0, -30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      <Container className="text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-medium text-teal-200 backdrop-blur"
        >
          <Sparkles size={16} aria-hidden="true" />
          The easiest way to book live experiences
        </motion.p>

        <motion.h1
          variants={container}
          initial="hidden"
          animate="show"
          className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl"
        >
          {words.map((w) => (
            <motion.span
              key={w.text}
              variants={item}
              className={`mr-3 inline-block ${
                w.accent
                  ? "bg-gradient-to-r from-teal-300 to-brand-400 bg-clip-text text-transparent"
                  : ""
              }`}
            >
              {w.text}
            </motion.span>
          ))}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-slate-300"
        >
          Concerts, conferences, workshops and festivals, all in one place. Find your
          next experience and book it in seconds.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.5 }}
          className="mt-8 flex flex-wrap justify-center gap-4"
        >
          <Button to="/events" size="lg">
            <Ticket size={18} aria-hidden="true" /> Browse Events
          </Button>
          <Button href="#categories" variant="light" size="lg">
            Explore categories <ArrowRight size={18} aria-hidden="true" />
          </Button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <SearchBar />
        </motion.div>

        <dl className="mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-2xl font-extrabold sm:text-3xl">{s.value}</dd>
              <p aria-hidden="true" className="mt-1 text-xs text-slate-400 sm:text-sm">
                {s.label}
              </p>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}