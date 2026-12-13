import { useCallback, useEffect, useState } from "react";
import { MessageSquareText } from "lucide-react";
import { Link } from "react-router-dom";
import Skeleton from "../ui/Skeleton.jsx";
import { Stars } from "./StarRating.jsx";
import ReviewForm from "./ReviewForm.jsx";
import { getMyReviewStatus, getReviews } from "../../services/review.service.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatDate } from "../../utils/format.js";

export default function ReviewsSection({ eventId }) {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    getReviews(eventId).then(setData).catch((e) => setError(e.message));
    if (isAuthenticated) getMyReviewStatus(eventId).then(setStatus).catch(() => setStatus(null));
  }, [eventId, isAuthenticated]);

  useEffect(load, [load]);

  const total = data ? Object.values(data.stars).reduce((a, b) => a + b, 0) : 0;
  const avg = total ? Object.entries(data.stars).reduce((s, [k, v]) => s + k * v, 0) / total : 0;

  return (
    <section aria-labelledby="reviews-title">
      <h2 id="reviews-title" className="text-xl font-extrabold text-navy-900 dark:text-white">Reviews</h2>

      {error ? (
        <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>
      ) : !data ? (
        <div className="mt-4 space-y-3" aria-busy="true"><Skeleton className="h-16 rounded-xl" /><Skeleton className="h-16 rounded-xl" /></div>
      ) : (
        <>
          {total > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-6">
              <div>
                <p className="text-4xl font-extrabold text-navy-900 dark:text-white">{avg.toFixed(1)}</p>
                <Stars value={avg} />
                <p className="mt-1 text-xs text-slate-500">{total} review{total > 1 ? "s" : ""}</p>
              </div>
              <ul className="min-w-[10rem] flex-1 space-y-1" aria-label="Rating breakdown">
                {[5, 4, 3, 2, 1].map((n) => (
                  <li key={n} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <span className="w-3">{n}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                      <span className="block h-full rounded-full bg-amber-400" style={{ width: `${(data.stars[n] / total) * 100}%` }} />
                    </span>
                    <span className="w-6 text-right">{data.stars[n]}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5">
            {!isAuthenticated ? (
              <p className="text-sm text-slate-600 dark:text-slate-400">
                <Link to="/login" className="font-semibold text-brand-600 hover:underline">Log in</Link> to review events you attended.
              </p>
            ) : status?.canReview ? (
              <ReviewForm key={status.review?._id || "new"} eventId={eventId} existing={status.review} onSaved={load} />
            ) : status ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {!status.attended ? "Only people who booked this event can review it." : "You can review this event after it ends."}
              </p>
            ) : null}
          </div>

          {data.reviews.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 p-8 text-center dark:border-white/15">
              <MessageSquareText className="mx-auto text-brand-600" aria-hidden="true" />
              <p className="mt-2 font-semibold text-navy-900 dark:text-white">No reviews yet</p>
              <p className="text-sm text-slate-500">Be the first to share your experience.</p>
            </div>
          ) : (
            <ul className="mt-6 space-y-4">
              {data.reviews.map((r) => (
                <li key={r._id} className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-navy-900">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-navy-900 dark:text-white">{r.userName}</p>
                    <span className="text-xs text-slate-500">{formatDate(r.createdAt)}</span>
                  </div>
                  <Stars value={r.rating} size={14} />
                  {r.comment && <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">{r.comment}</p>}
                  {r.reply?.text && (
                    <div className="mt-3 rounded-xl bg-lavender-100 p-3 text-sm dark:bg-white/5">
                      <p className="text-xs font-bold text-brand-600 dark:text-brand-400">Organizer reply</p>
                      <p className="mt-1 text-slate-700 dark:text-slate-300">{r.reply.text}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}