import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { categoryMap } from "../../data/categories.js";

// Har tile ka alag rang, taake sab ek jaisi na lagein
const tints = ["", "hue-rotate-30", "hue-rotate-60", "-hue-rotate-30"];

function Tile({ category, caption, index, className = "" }) {
  const Icon = category.icon;
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${category.gradient} ${tints[index % tints.length]} ${className}`}
    >
      <Icon size={56} strokeWidth={1.25} aria-hidden="true" className="text-white/30" />
      <span className="absolute bottom-3 left-3 rounded-full bg-black/40 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
        {caption}
      </span>
    </div>
  );
}

export default function EventGallery({ items = [], categoryId }) {
  const [active, setActive] = useState(null); // kaun si tile khuli hai
  const category = categoryMap[categoryId];

  const close = useCallback(() => setActive(null), []);
  const move = useCallback(
    (step) => setActive((i) => (i === null ? i : (i + step + items.length) % items.length)),
    [items.length]
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") move(1);
      if (e.key === "ArrowLeft") move(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active, close, move]);

  if (!items.length) return null;

  return (
    <section aria-labelledby="gallery-title">
      <h2 id="gallery-title" className="text-xl font-extrabold text-navy-900 dark:text-white">
        Gallery
      </h2>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {items.map((caption, i) => (
          <button
            key={caption}
            onClick={() => setActive(i)}
            aria-label={`Open image: ${caption}`}
            className="group overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <Tile
              category={category}
              caption={caption}
              index={i}
              className="h-32 transition duration-300 group-hover:scale-105 sm:h-36"
            />
          </button>
        ))}
      </div>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Gallery preview"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          >
            <button
              onClick={close}
              aria-label="Close preview"
              className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <X size={24} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); move(-1); }}
              aria-label="Previous image"
              className="absolute left-3 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:left-6"
            >
              <ChevronLeft size={28} />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); move(1); }}
              aria-label="Next image"
              className="absolute right-3 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 sm:right-6"
            >
              <ChevronRight size={28} />
            </button>

            <motion.div
              key={active}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-full max-w-3xl overflow-hidden rounded-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Tile category={category} caption={items[active]} index={active} className="h-72 sm:h-[26rem]" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}