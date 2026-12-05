import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import Container from "../ui/Container.jsx";
import Button from "../ui/Button.jsx";
import Reveal from "../ui/Reveal.jsx";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setDone(true);
    setEmail("");
  };

  return (
    <section className="py-20">
      <Container>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-brand-700 px-6 py-14 text-center text-white sm:px-12">
            <div
              aria-hidden="true"
              className="absolute -right-10 -top-10 -z-10 h-48 w-48 rounded-full bg-teal-400/30 blur-3xl"
            />
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Never miss a great event
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-300">
              Subscribe to get hand-picked events and early-bird offers delivered to your inbox.
            </p>

            {done ? (
              <p
                role="status"
                className="mx-auto mt-8 inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 font-semibold text-teal-200"
              >
                <CheckCircle2 size={20} aria-hidden="true" />
                Thanks for subscribing!
              </p>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row"
              >
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-white placeholder:text-slate-400 outline-none focus:border-teal-300 focus:ring-2 focus:ring-teal-300/40"
                />
                <Button type="submit" variant="teal" size="lg" className="shrink-0">
                  Subscribe <Send size={16} aria-hidden="true" />
                </Button>
              </form>
            )}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}