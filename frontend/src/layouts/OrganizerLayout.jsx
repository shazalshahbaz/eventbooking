import { NavLink, Outlet } from "react-router-dom";
import { CalendarRange, LayoutDashboard } from "lucide-react";
import Container from "../components/ui/Container.jsx";

const links = [
  { to: "/organizer", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/organizer/events", label: "My events", icon: CalendarRange, end: false },
];

export default function OrganizerLayout() {
  const cls = ({ isActive }) =>
    `flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
      isActive
        ? "bg-brand-600 text-white"
        : "text-slate-600 hover:bg-brand-50 dark:text-slate-300 dark:hover:bg-white/10"
    }`;

  return (
    <Container className="py-8">
      <div className="grid gap-6 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="Organizer" className="flex gap-2 overflow-x-auto lg:flex-col lg:self-start">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={cls}>
              <Icon size={18} aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </Container>
  );
}