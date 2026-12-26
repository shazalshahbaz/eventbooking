import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { updatePreferences } from "../../services/preferences.service.js";

export default function PreferencesCard() {
  const { user, setUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const emailOn = user.preferences?.emailNotifications !== false;

  const setTheme = (want) => theme !== want && toggleTheme();

  const toggleEmail = async () => {
    setBusy(true);
    try {
      setUser(await updatePreferences(!emailOn));
      toast.success(!emailOn ? "Email notifications on" : "Email notifications off");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const themeBtn = (value, Icon, label) => (
    <button type="button" onClick={() => setTheme(value)} aria-pressed={theme === value}
      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
        theme === value ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 text-slate-600 hover:border-brand-400 dark:border-white/10 dark:text-slate-300"}`}>
      <Icon size={16} aria-hidden="true" /> {label}
    </button>
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900">
      <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Preferences</h2>

      <div className="mt-5">
        <p className="text-sm font-semibold text-navy-900 dark:text-slate-200">Theme</p>
        <div className="mt-2 flex gap-2">{themeBtn("light", Sun, "Light")}{themeBtn("dark", Moon, "Dark")}</div>
      </div>

      <div className="mt-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-navy-900 dark:text-slate-200">Email notifications</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Booking confirmations and cancellations. Password emails are always sent.</p>
        </div>
        <button type="button" role="switch" aria-checked={emailOn} aria-label="Email notifications" disabled={busy} onClick={toggleEmail}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${emailOn ? "bg-brand-600" : "bg-slate-300 dark:bg-white/20"}`}>
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${emailOn ? "left-[22px]" : "left-0.5"}`} />
        </button>
      </div>
    </section>
  );
}