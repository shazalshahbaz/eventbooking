import { useCallback, useEffect, useState } from "react";
import { getEventById, getRelatedEvents } from "../services/event.service.js";

export default function useEvent(id) {
  const [state, setState] = useState({
    event: null,
    related: [],
    loading: true,
    error: null,
    notFound: false,
  });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setState({ event: null, related: [], loading: true, error: null, notFound: false });

    getEventById(id)
      .then((event) => {
        if (ignore) return;
        setState((s) => ({ ...s, event, loading: false }));
        // Related events fail ho jayein to bhi page chalta rahe
        getRelatedEvents(id)
          .then((related) => !ignore && setState((s) => ({ ...s, related })))
          .catch(() => {});
      })
      .catch((err) => {
        if (ignore) return;
        // Galat ya na-maujood ID dono par backend 400 / 404 deta hai
        const notFound = /not found|invalid/i.test(err.message);
        setState((s) => ({ ...s, loading: false, notFound, error: notFound ? null : err.message }));
      });

    return () => {
      ignore = true;
    };
  }, [id, attempt]);

  const refetch = useCallback(() => setAttempt((a) => a + 1), []);
  return { ...state, refetch };
}