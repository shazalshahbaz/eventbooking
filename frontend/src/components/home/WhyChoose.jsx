import { BadgeCheck, Headphones, ShieldCheck, Zap } from "lucide-react";
import Container from "../ui/Container.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import Reveal from "../ui/Reveal.jsx";

const features = [
  {
    icon: Zap,
    title: "Instant booking",
    text: "Pick your event, choose your tickets and get confirmation in seconds.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments",
    text: "Every transaction is protected with trusted, encrypted payment processing.",
  },
  {
    icon: BadgeCheck,
    title: "Verified organizers",
    text: "We review every organizer so you can book with complete confidence.",
  },
  {
    icon: Headphones,
    title: "Friendly support",
    text: "Our team is always ready to help if you have a question or an issue.",
  },
];

export default function WhyChoose() {
  return (
    <section id="why-us" className="bg-lavender-100 py-20 dark:bg-navy-900/40">
      <Container>
        <SectionHeading
          eyebrow="Why Eventify"
          title="Everything you need for a perfect night out"
          subtitle="We take care of the details so you can enjoy the moment."
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.08} className="h-full">
              <div className="h-full rounded-2xl border border-white bg-white/80 p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-navy-900">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-teal-500 text-white shadow-md shadow-brand-600/30">
                  <Icon size={24} aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-navy-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}