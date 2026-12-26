import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useNotifications } from "../../context/NotificationContext.jsx";

export default function NotificationBell() {
  const { isAuthenticated } = useAuth();
  const { items, unread, markRead, markAll } = useNotifications();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  if (!isAuthenticated) return null;

  const openItem = (n) => {
    if (!n.read) markRead(n._id);
    setOpen(false);
    // sirf app ke andar ka link
    if (n.link?.startsWith("/") && !n.link.startsWith("//")) navigate(n.link);
  };

  return (
    <div
      className="relative"
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
      >
        <Bell size={20} />
        {unread > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-navy-900">
          <div className="flex items-center justify-between px-2 py-1">
            <p className="font-semibold text-slate-900 dark:text-white">Notifications</p>
            {unread > 0 && (
              <button type="button" onClick={markAll} className="text-xs text-brand-600 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 && (
              <p className="p-4 text-center text-sm text-slate-500">No notifications yet</p>
            )}
            {items.map((n) => (
              <button
                key={n._id}
                type="button"
                onClick={() => openItem(n)}
                className={`block w-full rounded-xl p-3 text-left hover:bg-slate-100 dark:hover:bg-white/10 ${n.read ? "opacity-60" : ""}`}
              >
                <p className="text-sm font-medium text-slate-900 dark:text-white">{n.title}</p>
                {n.body && <p className="text-xs text-slate-600 dark:text-slate-400">{n.body}</p>}
                <p className="mt-1 text-[11px] text-slate-400">{new Date(n.createdAt).toLocaleString()}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}