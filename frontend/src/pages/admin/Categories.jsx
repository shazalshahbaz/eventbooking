import { useEffect, useState } from "react";
import Skeleton from "../../components/ui/Skeleton.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import Button from "../../components/ui/Button.jsx";
import { getAdminCategories, updateCategory } from "../../services/admin.service.js";

const input = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy-950 dark:text-white";

function Row({ cat, onSaved, onError }) {
  const [name, setName] = useState(cat.name);
  const [gradient, setGradient] = useState(cat.gradient);
  const [busy, setBusy] = useState(false);
  const changed = name.trim() !== cat.name || gradient.trim() !== cat.gradient;

  const save = async (changes) => {
    setBusy(true);
    onError("");
    try {
      await updateCategory(cat.id, changes);
      onSaved();
    } catch (e) {
      onError(e.errors?.length ? e.errors.map((x) => x.message).join(". ") : e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-navy-900">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br ${cat.gradient}`} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs text-slate-500">{cat.id} • {cat.eventsCount} event(s)</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${cat.active ? "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300" : "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"}`}>
          {cat.active ? "Active" : "Inactive"}
        </span>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Name
          <input className={`${input} mt-1`} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Gradient (Tailwind)
          <input className={`${input} mt-1`} value={gradient} onChange={(e) => setGradient(e.target.value)} placeholder="from-pink-500 to-rose-500" />
        </label>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button disabled={!changed || busy} onClick={() => save({ name: name.trim(), gradient: gradient.trim() })}>Save</Button>
        <Button variant="outline" disabled={busy} onClick={() => save({ active: !cat.active })}>
          {cat.active ? "Make inactive" : "Make active"}
        </Button>
      </div>
    </li>
  );
}

export default function Categories() {
  const [cats, setCats] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = () => getAdminCategories().then((d) => setCats(d.categories)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  if (error) return <ErrorState message={error} onRetry={() => { setError(""); load(); }} />;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Categories</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Inactive categories cannot be used for new events. Existing events stay as they are.
        </p>
      </div>
      {notice && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{notice}</p>}
      {!cats ? <div className="space-y-3" aria-busy="true">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}</div> : (
        <ul className="space-y-3">
          {cats.map((c) => <Row key={`${c.id}-${c.name}-${c.gradient}-${c.active}`} cat={c} onSaved={load} onError={setNotice} />)}
        </ul>
      )}
    </div>
  );
}