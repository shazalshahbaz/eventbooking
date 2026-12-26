import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import Button from "../ui/Button.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { startConversation } from "../../services/message.service.js";

export default function MessageOrganizer({ event }) {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  // Apne hi event par message ka option nahi
  if (user && String(event.owner) === String(user._id)) return null;

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      const conv = await startConversation(event._id, text.trim());
      toast.success("Message sent");
      navigate(`/messages/${conv._id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="msg-org-title" className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900">
      <h2 id="msg-org-title" className="flex items-center gap-2 text-xl font-extrabold text-navy-900 dark:text-white">
        <MessageSquare size={20} className="text-brand-600" aria-hidden="true" /> Questions?
      </h2>
      {!isAuthenticated ? (
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">Log in</Link> to message the organizer.
        </p>
      ) : !open ? (
        <>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Ask the organizer anything about this event.</p>
          <Button variant="outline" className="mt-4" onClick={() => setOpen(true)}>Message organizer</Button>
        </>
      ) : (
        <form onSubmit={send} className="mt-3 space-y-3">
          <label htmlFor="msg-text" className="sr-only">Your message</label>
          <textarea id="msg-text" rows={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} autoFocus
            placeholder="Write your question..."
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy-950 dark:text-white" />
          <div className="flex gap-2">
            <Button type="submit" disabled={busy || !text.trim()}>{busy ? "Sending..." : "Send"}</Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </form>
      )}
    </section>
  );
}