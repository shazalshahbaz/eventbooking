import { SearchX } from "lucide-react";
import Button from "./Button.jsx";

export default function EmptyState({ title, text, onAction, actionLabel = "Clear all filters" }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center dark:border-white/15 dark:bg-navy-900">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-white/10 dark:text-brand-400">
        <SearchX size={30} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-navy-900 dark:text-white">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-slate-600 dark:text-slate-400">{text}</p>
      {onAction && (
        <Button onClick={onAction} className="mt-6">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}