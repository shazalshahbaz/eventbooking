export default function SectionHeading({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-2 text-sm font-bold uppercase tracking-wider text-brand-600 dark:text-teal-300">
            {eyebrow}
          </p>
        )}
        <h2 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white sm:text-4xl">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-3 text-slate-600 dark:text-slate-400">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}