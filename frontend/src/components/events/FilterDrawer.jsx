import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import Button from "../ui/Button.jsx";

export default function FilterDrawer({ open, onClose, total, children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden"; // peeche ka page scroll na ho
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <motion.div
            className="absolute inset-0 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="absolute left-0 top-0 flex h-full w-[88%] max-w-sm flex-col bg-lavender-50 shadow-2xl dark:bg-navy-950"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "tween", duration: 0.25 }}
          >
            <div className="flex items-center justify-end border-b border-slate-200 p-3 dark:border-white/10">
              <button
                onClick={onClose}
                aria-label="Close filters"
                className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                <X size={22} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
            <div className="border-t border-slate-200 p-4 dark:border-white/10">
              <Button onClick={onClose} size="lg" className="w-full">
                {total != null ? `Show ${total} events` : "Show events"}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}