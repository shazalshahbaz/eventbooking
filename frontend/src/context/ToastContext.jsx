import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const push = useCallback(
    (type, message, duration = 4500) => {
      const id = crypto.randomUUID();
      // Zyada se zyada 4 toasts ek saath
      setToasts((t) => [...t.slice(-3), { id, type, message }]);
      timers.current.set(id, setTimeout(() => dismiss(id), duration));
      return id;
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      toasts,
      dismiss,
      success: (m) => push("success", m),
      error: (m) => push("error", m, 6000),
      info: (m) => push("info", m),
    }),
    [toasts, dismiss, push]
  );

  return <ToastContext.Provider value={api}>{children}</ToastContext.Provider>;
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
};