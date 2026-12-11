const styles = {
  draft: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  pending_review: "bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200",
  published: "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300",
  rejected: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  cancelled: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300",
};

const labels = { pending_review: "In review" };

export default function EventStatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ${styles[status] || styles.draft}`}>
      {labels[status] || status}
    </span>
  );
}