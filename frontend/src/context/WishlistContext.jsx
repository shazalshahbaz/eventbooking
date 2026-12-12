import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { useToast } from "./ToastContext.jsx";
import { getSavedIds, toggleSaved } from "../services/wishlist.service.js";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [ids, setIds] = useState(() => new Set());

  // Login par IDs lao, logout par saaf
  useEffect(() => {
    if (!isAuthenticated) {
      setIds(new Set());
      return;
    }
    let ignore = false;
    getSavedIds()
      .then((list) => !ignore && setIds(new Set(list)))
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [isAuthenticated]);

  const toggle = useCallback(
    async (eventId) => {
      if (!isAuthenticated) {
        toast.info("Log in to save events");
        navigate("/login");
        return;
      }
      const wasSaved = ids.has(eventId);
      // Optimistic: foran badlo, fail ho to wapas
      setIds((s) => {
        const n = new Set(s);
        wasSaved ? n.delete(eventId) : n.add(eventId);
        return n;
      });
      try {
        const saved = await toggleSaved(eventId);
        toast.success(saved ? "Saved to your list" : "Removed from saved");
      } catch (err) {
        setIds((s) => {
          const n = new Set(s);
          wasSaved ? n.add(eventId) : n.delete(eventId);
          return n;
        });
        toast.error(err.message);
      }
    },
    [ids, isAuthenticated, navigate, toast]
  );

  const value = useMemo(() => ({ ids, isSaved: (id) => ids.has(id), toggle, count: ids.size }), [ids, toggle]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used inside WishlistProvider");
  return ctx;
};