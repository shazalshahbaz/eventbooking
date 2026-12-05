import { useEffect, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Menu, X } from "lucide-react";
import Container from "../ui/Container.jsx";
import Button from "../ui/Button.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

const pageLinks = [
  { to: "/", label: "Home" },
  { to: "/events", label: "Events" },
];

const anchorLinks = [
  { href: "/#categories", label: "Categories" },
  { href: "/#trending", label: "Trending" },
  { href: "/#why-us", label: "Why Eventify" },
];

const idle =
  "text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-white";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition ${
      isActive ? "text-brand-600 dark:text-brand-400" : idle
    }`;

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? "border-slate-200 bg-white/85 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-navy-950/85"
          : "border-transparent bg-white/60 backdrop-blur dark:bg-navy-950/60"
      }`}
    >
      <Container className="flex h-16 items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-extrabold text-navy-900 dark:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-teal-500 text-white shadow-md shadow-brand-600/30">
            <CalendarDays size={20} aria-hidden="true" />
          </span>
          Eventify
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {pageLinks.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          {anchorLinks.map((l) => (
            <a key={l.href} href={l.href} className={`text-sm font-semibold transition ${idle}`}>
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button to="/events" className="hidden sm:inline-flex">
            Book Now
          </Button>
          <button
            className="rounded-xl p-2 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10 lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-1 border-t border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-navy-950 lg:hidden"
          >
            {pageLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end
                onClick={() => setOpen(false)}
                className={(s) => `rounded-lg px-3 py-2.5 ${linkClass(s)}`}
              >
                {l.label}
              </NavLink>
            ))}
            {anchorLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${idle}`}
              >
                {l.label}
              </a>
            ))}
            <Button to="/events" className="mt-2" onClick={() => setOpen(false)}>
              Book Now
            </Button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}