import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useMessages } from "../context/MessageContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { getMessages, sendMessage } from "../services/message.service.js";
import { formatDateTime } from "../utils/format.js";

export default function Chat() {
  const { id } = useParams();
  const { user } = useAuth();
  const { subscribe, refreshUnread } = useMessages();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottom = useRef(null);

  const load = useCallback(() => {
    getMessages(id)
      .then((d) => {
        setData(d);
        refreshUnread(); // kholte hi server ne unread zero kar diya
      })
      .catch((e) => setError(e.message));
  }, [id, refreshUnread]);

  useEffect(load, [load]);

  // Isi chat ki nayi message live aaye to dobara load
  useEffect(() => subscribe((p) => p.conversationId === id && load()), [subscribe, id, load]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [data?.messages.length]);

  const submit = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || sending) return;
    setSending(true);
    try {
      const msg = await sendMessage(id, value);
      setData((d) => ({ ...d, messages: [...d.messages, msg] }));
      setText("");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) submit(e);
  };

  if (error) {
    return (
      <Container className="py-10">
        <ErrorState message={error} />
        <div className="mt-6 text-center"><Button to="/messages">Back to messages</Button></div>
      </Container>
    );
  }

  return (
    <Container className="py-6">
      <div className="mx-auto flex h-[calc(100vh-9rem)] max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-navy-900">
        <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-3 dark:border-white/10">
          <Link to="/messages" aria-label="Back to messages" className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10">
            <ArrowLeft size={20} />
          </Link>
          {data ? (
            <div className="min-w-0">
              <p className="truncate font-bold text-navy-900 dark:text-white">{data.conversation.other.name}</p>
              <Link to={`/events/${data.conversation.eventId}`} className="block truncate text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400">
                {data.conversation.eventTitle}
              </Link>
            </div>
          ) : <Skeleton className="h-9 w-48" />}
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" role="log" aria-live="polite" aria-label="Messages">
          {!data ? (
            <><Skeleton className="h-12 w-2/3" /><Skeleton className="ml-auto h-12 w-1/2" /></>
          ) : (
            data.messages.map((m) => {
              const mine = String(m.sender) === String(user._id);
              return (
                <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${mine ? "rounded-br-md bg-brand-600 text-white" : "rounded-bl-md bg-lavender-100 text-slate-800 dark:bg-white/10 dark:text-slate-100"}`}>
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    <p className={`mt-1 text-[10px] ${mine ? "text-white/70" : "text-slate-500 dark:text-slate-400"}`}>{formatDateTime(m.createdAt)}</p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottom} />
        </div>

        <form onSubmit={submit} className="flex items-end gap-2 border-t border-slate-100 p-3 dark:border-white/10">
          <label htmlFor="chat-input" className="sr-only">Type a message</label>
          <textarea id="chat-input" rows={1} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKey}
            placeholder="Type a message... (Enter to send)"
            className="max-h-32 flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy-950 dark:text-white" />
          <Button type="submit" disabled={sending || !text.trim()} aria-label="Send message"><Send size={16} aria-hidden="true" /></Button>
        </form>
      </div>
    </Container>
  );
}