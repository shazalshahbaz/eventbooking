import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Loader2, Mail } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import FormField from "../components/ui/FormField.jsx";
import Button from "../components/ui/Button.jsx";
import { forgotPassword } from "../services/auth.service.js";
import { rules } from "../utils/validators.js";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const problem = rules.email(email);
    setError(problem);
    if (problem) return;

    setSubmitting(true);
    try {
      await forgotPassword(email.trim());
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we will send you a reset link."
      footer={
        <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
          Back to log in
        </Link>
      }
    >
      {done ? (
        <div role="status" className="rounded-2xl bg-teal-50 p-5 text-center dark:bg-teal-500/10">
          <CheckCircle2 size={32} className="mx-auto text-teal-600 dark:text-teal-300" aria-hidden="true" />
          <p className="mt-3 font-semibold text-teal-800 dark:text-teal-200">Check your email</p>
          <p className="mt-1 text-sm text-teal-700 dark:text-teal-300">
            If an account with that email exists, a reset link has been sent. The link works for 15 minutes.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          <FormField id="email" label="Email" type="email" icon={Mail} autoComplete="email"
            placeholder="you@example.com" value={email}
            onChange={(e) => { setEmail(e.target.value); setError(""); }} error={error} />
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? <><Loader2 size={18} className="animate-spin" /> Sending...</> : "Send reset link"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}