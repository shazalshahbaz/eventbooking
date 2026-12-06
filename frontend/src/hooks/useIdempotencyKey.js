import { useRef } from "react";

// Ek checkout session ki ek hi key. Double-click ya refresh par wahi key jati hai,
// is liye server do booking nahi banata. Nayi booking chahiye to reset() call karein.
export default function useIdempotencyKey() {
  const ref = useRef(null);
  if (!ref.current) ref.current = crypto.randomUUID();

  return {
    key: ref.current,
    reset: () => {
      ref.current = crypto.randomUUID();
    },
  };
}