import { useEffect, useRef, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronDown, LayoutDashboard, LogOut, Menu, ShieldCheck, Ticket, User, X, Heart } from "lucide-react";import Container from "../ui/Container.jsx";
import Button from "../ui/Button.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import MessagesLink from "./MessagesLink.jsx";
import NotificationBell from "./NotificationBell.jsx";

const pageLinks = [
  { to: "/", label: "Home" },
  { to: "/events", label: "Events" },
];

const anchorLinks = [
  { href: "/#categories", label: "Categories" },
  { href: "/#trending", label: "Trending" },
  { href: "/#why-us", label: "Why Eventify" },
];

const idle = "text-slate-600 hover:text-brand-600 dark:text-slate-300 dark:hover:text-white";

function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Bahar click ya Escape par band
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item =
    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-lavender-100 dark:text-slate-200 dark:hover:bg-white/10";

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-xl p-1.5 pr-2.5 hover:bg-slate-100 dark:hover:bg-white/10"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-600 to-teal-500 text-sm font-bold text-white">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-[7rem] truncate text-sm font-semibold text-navy-900 dark:text-white sm:block">
          {user.name}
        </span>
        <ChevronDown size={16} aria-hidden="true" className="text-slate-500" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-navy-900"
        >
          <div className="border-b border-slate-100 px-3 pb-2 pt-1 dark:border-white/10">
            <p className="truncate text-sm font-bold text-navy-900 dark:text-white">{user.name}</p>
            <p className="truncate text-xs capitalize text-slate-500 dark:text-slate-400">{user.role}</p>
          </div>
          <Link to="/my-bookings" role="menuitem" onClick={() => setOpen(false)} className={`${item} mt-1`}>
            <Ticket size={16} aria-hidden="true" /> My bookings
          </Link>
          <Link to="/saved" role="menuitem" onClick={() => setOpen(false)} className={item}>
  <Heart size={16} aria-hidden="true" /> Saved events
</Link>
          <Link to="/profile" role="menuitem" onClick={() => setOpen(false)} className={`${item} mt-1`}>
            <User size={16} aria-hidden="true" /> My profile
          </Link>
          <Link to="/dashboard" role="menuitem" onClick={() => setOpen(false)} className={item}>
            <LayoutDashboard size={16} aria-hidden="true" /> Dashboard
          </Link>
          {(user.role === "organizer" || user.role === "admin") && (
            <Link to="/organizer" role="menuitem" onClick={() => setOpen(false)} className={item}>
              <LayoutDashboard size={16} aria-hidden="true" /> Organizer dashboard
            </Link>
          )}
          {user.role === "admin" && (
            <Link to="/admin" role="menuitem" onClick={() => setOpen(false)} className={item}>
              <ShieldCheck size={16} aria-hidden="true" /> Admin
            </Link>
          )}
          <button role="menuitem" onClick={() => { setOpen(false); onLogout(); }}
            className={`${item} text-red-600 dark:text-red-400`}>
            <LogOut size={16} aria-hidden="true" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated, loading, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    navigate("/", { replace: true });
    await logout();
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition ${isActive ? "text-brand-600 dark:text-brand-400" : idle}`;

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? "border-slate-200 bg-white/85 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-navy-950/85"
          : "border-transparent bg-white/60 backdrop-blur dark:bg-navy-950/60"
      }`}
    >
      <Container className="flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-navy-900 dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-teal-500 text-white shadow-md shadow-brand-600/30">
            <CalendarDays size={20} aria-hidden="true" />
          </span>
          Eventify
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          {pageLinks.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkClass}>{l.label}</NavLink>
          ))}
          {anchorLinks.map((l) => (
            <a key={l.href} href={l.href} className={`text-sm font-semibold transition ${idle}`}>{l.label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
                    {isAuthenticated && (
            <>
              <MessagesLink />
              <NotificationBell />
            </>
          )}

          {/* Auth ka pata chalne tak jagah khali rakhte hain (jhatka na lage) */}
          {loading ? (
            <span className="h-9 w-24" aria-hidden="true" />
          ) : isAuthenticated ? (
            <UserMenu user={user} onLogout={handleLogout} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button to="/login" variant="ghost">Log in</Button>
              <Button to="/register">Sign up</Button>
            </div>
          )}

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
              <NavLink key={l.to} to={l.to} end onClick={() => setOpen(false)}
                className={(s) => `rounded-lg px-3 py-2.5 ${linkClass(s)}`}>
                {l.label}
              </NavLink>
            ))}
            {anchorLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-sm font-semibold ${idle}`}>
                {l.label}
              </a>
            ))}
            {!loading && !isAuthenticated && (
              <div className="mt-2 grid grid-cols-2 gap-3">
                <Button to="/login" variant="outline" onClick={() => setOpen(false)}>Log in</Button>
                <Button to="/register" onClick={() => setOpen(false)}>Sign up</Button>
              </div>
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}