import { useEffect, useState } from "react";
import { getFilterOptions } from "../services/event.service.js";

export default function useFilterOptions() {
  const [state, setState] = useState({ options: null, loading: true });

  useEffect(() => {
    getFilterOptions()
      .then((options) => setState({ options, loading: false }))
      .catch(() => setState({ options: null, loading: false })); // na aaye to bhi page chalega
  }, []);

  return state;
}