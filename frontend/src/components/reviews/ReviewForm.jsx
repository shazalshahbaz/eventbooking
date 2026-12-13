import { useState } from "react";
import Button from "../ui/Button.jsx";
import { StarInput } from "./StarRating.jsx";
import { saveReview } from "../../services/review.service.js";
import { useToast } from "../../context/ToastContext.jsx";

export default function ReviewForm({ eventId, existing, onSaved }) {
  const toast = useToast();
  const [rating, setRating] = useState(existing?.rating || 0);
  const [comment, setComment] = useState(existing?.comment || "");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!rating) return toast.error("Please choose a star rating");
    setBusy(true);
    try {
      await saveReview(eventId, { rating, comment: comment.trim() });
      toast.success(existing ? "Review updated" : "Thanks for your review!");
      onSaved();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-navy-900">
      <h3 className="font-bold text-navy-900 dark:text-white">{existing ? "Edit your review" : "Write a review"}</h3>
      <StarInput value={rating} onChange={setRating} />
      <label htmlFor="rv-comment" className="sr-only">Comment</label>
      <textarea id="rv-comment" rows={3} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience (optional)"
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-500 dark:border-white/15 dark:bg-navy-950 dark:text-white" />
      <Button type="submit" disabled={busy}>{busy ? "Saving..." : existing ? "Update review" : "Submit review"}</Button>
    </form>
  );
}