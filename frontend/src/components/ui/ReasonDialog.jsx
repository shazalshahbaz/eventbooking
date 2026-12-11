import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Button from "./Button.jsx";

// Reject/takedown: reason (5+ characters) zaroori
export default function ReasonDialog({ open, title, text, confirmLabel, busy, onConfirm, onClose }) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (open) setReason("");
  }, [open]);

  const valid = reason.trim().length >= 5;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={() => !busy && onClose()}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-labelledby="reason-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-navy-900"
            initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="reason-title" className="text-lg font-extrabold text-navy-900 dark:text-white">{title}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{text}</p>
            <label htmlFor="reason" className="mt-4 block text-sm font-semibold text-navy-900 dark:text-slate-200">Reason</label>
            <textarea id="reason" rows={3} maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy-950 dark:text-white" />
            <p className="mt-1 text-xs text-slate-500">At least 5 characters. The organizer will see this.</p>
            <div className="mt-5 flex justify-end gap-3">
              <Button variant="ghost" onClick={onClose} disabled={busy}>Cancel</Button>
              <Button onClick={() => onConfirm(reason.trim())} disabled={busy || !valid}
                className="!bg-red-600 !bg-none hover:!bg-red-700">
                {busy ? "Please wait..." : confirmLabel}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}