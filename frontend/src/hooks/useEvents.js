import { useCallback, useEffect, useState } from "react";
import { getEvents } from "../services/event.service.js";

export default function useEvents(params) {
  const [state, setState] = useState({
    events: [],
    pagination: null,
    loading: true,
    error: null,
  });
  const [attempt, setAttempt] = useState(0);

  // params object har baar naya banta hai, is liye string bana kar compare karte hain
  const key = JSON.stringify(params);

  useEffect(() => {
    let ignore = false;
    setState((s) => ({ ...s, loading: true, error: null }));

    getEvents(JSON.parse(key))
      .then((data) => {
        if (!ignore) {
          setState({ events: data.events, pagination: data.pagination, loading: false, error: null });
        }
      })
      .catch((err) => {
        if (!ignore) {
          setState((s) => ({ ...s, loading: false, error: err.message }));
        }
      });

    // Naya request shuru ho to purane ka jawab ignore
    return () => {
      ignore = true;
    };
  }, [key, attempt]);

  // Error par "Retry" button ke liye
  const refetch = useCallback(() => setAttempt((a) => a + 1), []);

  return { ...state, refetch };
}