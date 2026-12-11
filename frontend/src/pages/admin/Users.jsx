import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import Skeleton from "../../components/ui/Skeleton.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import Button from "../../components/ui/Button.jsx";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { getUsers, setUserRole, setUserStatus } from "../../services/admin.service.js";
import { formatDate } from "../../utils/format.js";

const select =
  "rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none dark:border-white/10 dark:bg-navy-900 dark:text-white";

export default function Users() {
  const { user: me } = useAuth();
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const search = useDebounce(query, 400);
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [target, setTarget] = useState(null); // suspend dialog
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError("");
    getUsers({ role, status, search, page, limit: 12 }).then(setData).catch((e) => setError(e.message));
  }, [role, status, search, page]);

  useEffect(load, [load]);
  useEffect(() => setPage(1), [role, status, search]);

  const act = async (fn) => {
    setBusy(true);
    setNotice("");
    try {
      await fn();
      setTarget(null);
      load();
    } catch (e) {
      setNotice(e.message);
      setTarget(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">Users</h1>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-white/10 dark:bg-navy-900">
          <Search size={16} className="text-brand-600" aria-hidden="true" />
          <span className="sr-only">Search users</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name or email..."
            className="bg-transparent text-sm outline-none dark:text-white" />
        </label>
        <label className="sr-only" htmlFor="f-role">Role</label>
        <select id="f-role" className={select} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option value="customer">Customer</option>
          <option value="organizer">Organizer</option>
          <option value="admin">Admin</option>
        </select>
        <label className="sr-only" htmlFor="f-status">Status</label>
        <select id="f-status" className={select} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Any status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {notice && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{notice}</p>
      )}

      {error ? (
        <ErrorState message={error} onRetry={load} />
      ) : !data ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
        </div>
      ) : data.users.length === 0 ? (
        <EmptyState title="No users found" text="Try changing the search or filters." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-navy-900">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Users</caption>
              <thead className="text-xs uppercase text-slate-500 dark:text-slate-400">
                <tr>
                  {["User", "Role", "Status", "Joined", "Actions"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="text-slate-700 dark:text-slate-300">
                {data.users.map((u) => {
                  const self = u._id === me._id;
                  const suspended = u.status === "suspended";
                  return (
                    <tr key={u._id} className="border-t border-slate-100 dark:border-white/10">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-navy-900 dark:text-white">{u.name}{self && " (you)"}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <label className="sr-only" htmlFor={`role-${u._id}`}>Role for {u.name}</label>
                        <select id={`role-${u._id}`} className={select} value={u.role} disabled={self || busy}
                          onChange={(e) => act(() => setUserRole(u._id, e.target.value))}>
                          <option value="customer">Customer</option>
                          <option value="organizer">Organizer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                          suspended ? "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300"
                                    : "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300"}`}>
                          {suspended ? "Suspended" : "Active"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3">
                        {!self && (suspended ? (
                          <Button variant="outline" disabled={busy} onClick={() => act(() => setUserStatus(u._id, "active"))}>Activate</Button>
                        ) : (
                          <Button variant="ghost" className="!text-red-600" disabled={busy} onClick={() => setTarget(u)}>Suspend</Button>
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={!!target}
        title={`Suspend ${target?.name}?`}
        text="They will be logged out and unable to log in until you activate the account again."
        confirmLabel="Yes, suspend"
        cancelLabel="No, go back"
        busy={busy}
        onConfirm={() => act(() => setUserStatus(target._id, "suspended", "Suspended by admin"))}
        onClose={() => setTarget(null)}
      />
    </div>
  );
}