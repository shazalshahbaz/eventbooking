import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { getServerHealth } from "../../services/health.service.js";

export default function ServerStatus() {
  const [state, setState] = useState({ loading: true, ok: false, text: "" });

  useEffect(() => {
    getServerHealth()
      .then((res) =>
        setState({
          loading: false,
          ok: true,
          text: `${res.message} (DB: ${res.data?.database ?? "unknown"})`,
        })
      )
      .catch((err) => setState({ loading: false, ok: false, text: err.message }));
  }, []);

  if (state.loading) {
    return (
      <span className="inline-flex items-center gap-2 text-sm text-slate-500">
        <Loader2 size={16} className="animate-spin" /> Checking server...
      </span>
    );
  }

  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium ${
        state.ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
      }`}
    >
      {state.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
      {state.text}
    </motion.span>
  );
}