import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import { useMessages } from "../context/MessageContext.jsx";
import { getConversations } from "../services/message.service.js";
import { formatDateTime } from "../utils/format.js";

export default function Inbox() {
  const { subscribe, refreshUnread } = useMessages();
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setError("");
    getConversations().then(setItems).catch((e) => setError(e.message));
  }, []);

  useEffect(load, [load]);
  useEffect(() => subscribe(load), [subscribe, load]); // nayi message par list taza
  useEffect(() => { refreshUnread(); }, [refreshUnread]);

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Messages</h1>
      <div className="mt-6 max-w-3xl">
        {error ? (
          <ErrorState message={error} onRetry={load} />
        ) : !items ? (
          <div className="space-y-3" aria-busy="true">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-white/15 dark:bg-navy-900">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-white/10 dark:text-brand-400">
              <MessageSquare size={30} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold text-navy-900 dark:text-white">No conversations yet</h2>
            <p className="mx-auto mt-2 max-w-md text-slate-600 dark:text-slate-400">Open an event and tap "Message organizer" to ask a question.</p>
            <Button to="/events" className="mt-6">Browse events</Button>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map((c) => (
              <li key={c._id}>
                <Link to={`/messages/${c._id}`}
                  className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-brand-400 dark:border-white/10 dark:bg-navy-900">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-teal-500 font-bold text-white" aria-hidden="true">
                    {c.other.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-bold text-navy-900 dark:text-white">{c.other.name}</span>
                      <span className="shrink-0 text-xs text-slate-500">{formatDateTime(c.lastMessageAt)}</span>
                    </span>
                    <span className="block truncate text-xs font-semibold text-brand-600 dark:text-brand-400">{c.eventTitle}</span>
                    <span className="block truncate text-sm text-slate-600 dark:text-slate-400">{c.lastMessage}</span>
                  </span>
                  {c.unread > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-bold text-white" aria-label={`${c.unread} unread`}>
                      {c.unread}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Container>
  );
}