import { Link } from "react-router-dom";
import { CalendarDays, Globe, Mail, MessageCircle, Share2 } from "lucide-react";
import Container from "../ui/Container.jsx";
import ServerStatus from "../common/ServerStatus.jsx";

const explore = [
  { to: "/events", label: "All Events" },
  { href: "/#categories", label: "Categories" },
  { href: "/#trending", label: "Trending" },
  { href: "/#featured", label: "Featured" },
];

// Ye pages baad ke phases mein banenge
const support = ["Help Center", "Organizers", "Terms of Service", "Privacy Policy"];

const socials = [
  { icon: Share2, label: "Share" },
  { icon: MessageCircle, label: "Community" },
  { icon: Globe, label: "Website" },
  { icon: Mail, label: "Email" },
];

const linkStyle = "text-sm text-slate-400 transition hover:text-white";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-navy-950 pt-16 text-slate-300">
      <Container>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-teal-500">
                <CalendarDays size={20} aria-hidden="true" />
              </span>
              Eventify
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Discover concerts, conferences, workshops and festivals near you, and book
              your tickets in a few simple clicks.
            </p>
            <div className="mt-6 flex gap-3">
              {socials.map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="/"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-slate-300 transition hover:-translate-y-0.5 hover:bg-brand-600 hover:text-white"
                >
                  <Icon size={18} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Explore</h3>
            <ul className="mt-4 space-y-3">
              {explore.map((l) => (
                <li key={l.label}>
                  {l.to ? (
                    <Link to={l.to} className={linkStyle}>{l.label}</Link>
                  ) : (
                    <a href={l.href} className={linkStyle}>{l.label}</a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Support</h3>
            <ul className="mt-4 space-y-3">
              {support.map((l) => (
                <li key={l}>
                  <Link to="/" className={linkStyle}>{l}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 sm:flex-row">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} Eventify. All rights reserved.
          </p>
          <ServerStatus />
        </div>
      </Container>
    </footer>
  );
}