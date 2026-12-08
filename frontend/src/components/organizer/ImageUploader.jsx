import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import Button from "../ui/Button.jsx";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX = 2 * 1024 * 1024;

// previewUrl: abhi dikhne wali tasveer. onSelect(file): nayi file chuni gayi.
export default function ImageUploader({ previewUrl, onSelect, onRemove, busy }) {
  const input = useRef(null);
  const [error, setError] = useState("");

  const pick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // wahi file dobara chunne par bhi chale
    if (!file) return;
    if (!ALLOWED.includes(file.type)) return setError("Only JPG, PNG or WebP images are allowed");
    if (file.size > MAX) return setError("Image must be 2 MB or smaller");
    setError("");
    onSelect(file);
  };

  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold text-navy-900 dark:text-slate-200">Banner image</span>
      <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-lavender-100 dark:border-white/20 dark:bg-white/5">
        {previewUrl ? (
          <img src={previewUrl} alt="Event banner preview" className="h-full w-full object-cover" />
        ) : (
          <div className="text-center text-sm text-slate-500 dark:text-slate-400">
            <ImagePlus size={28} className="mx-auto mb-2" aria-hidden="true" />
            No image yet
          </div>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40" role="status" aria-label="Uploading">
            <Loader2 className="animate-spin text-white" size={28} />
          </div>
        )}
      </div>

      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" aria-label="Choose banner image" />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => input.current?.click()} disabled={busy}>
          <ImagePlus size={16} aria-hidden="true" /> {previewUrl ? "Replace image" : "Choose image"}
        </Button>
        {previewUrl && (
          <Button type="button" variant="ghost" className="!text-red-600" onClick={onRemove} disabled={busy}>
            <Trash2 size={16} aria-hidden="true" /> Remove
          </Button>
        )}
      </div>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">JPG, PNG or WebP, up to 2 MB.</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}