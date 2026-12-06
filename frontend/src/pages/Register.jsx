import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Loader2, Lock, Mail, User } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import FormField from "../components/ui/FormField.jsx";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { fieldErrorsFromApi, rules, validate } from "../utils/validators.js";

const roles = [
  { value: "customer", title: "Customer", text: "I want to book events" },
  { value: "organizer", title: "Organizer", text: "I want to host events" },
];

export default function Register() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: "", email: "", password: "", confirm: "", role: "customer" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: "" }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    const found = validate(
      { name: rules.name, email: rules.email, password: rules.password, confirm: rules.confirm(values.password) },
      values
    );
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      });
      navigate("/", { replace: true });
    } catch (err) {
      const fieldErrors = fieldErrorsFromApi(err);
      setErrors(fieldErrors);
      // 409 (email pehle se maujood) ko email field ke neeche dikhao
      if (err.status === 409) setErrors({ email: err.message });
      else if (!Object.keys(fieldErrors).length) setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join Eventify to discover and book amazing events."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {formError && (
          <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
            {formError}
          </p>
        )}

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold text-navy-900 dark:text-slate-200">I am a</legend>
          <div className="grid grid-cols-2 gap-3">
            {roles.map((r) => (
              <label
                key={r.value}
                className={`cursor-pointer rounded-xl border p-3 text-sm transition ${
                  values.role === r.value
                    ? "border-brand-500 bg-brand-50 dark:bg-brand-600/15"
                    : "border-slate-300 hover:border-brand-400 dark:border-white/15"
                }`}
              >
                <input type="radio" name="role" value={r.value} checked={values.role === r.value}
                  onChange={set("role")} className="sr-only" />
                <span className="block font-bold text-navy-900 dark:text-white">{r.title}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">{r.text}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <FormField id="name" label="Full name" icon={User} autoComplete="name" placeholder="Ali Khan"
          value={values.name} onChange={set("name")} error={errors.name} />
        <FormField id="email" label="Email" type="email" icon={Mail} autoComplete="email" placeholder="you@example.com"
          value={values.email} onChange={set("email")} error={errors.email} />
        <FormField id="password" label="Password" type="password" icon={Lock} autoComplete="new-password"
          placeholder="At least 8 characters" hint="Use 8+ characters with a letter and a number."
          value={values.password} onChange={set("password")} error={errors.password} />
        <FormField id="confirm" label="Confirm password" type="password" icon={Lock} autoComplete="new-password"
          placeholder="Repeat your password" value={values.confirm} onChange={set("confirm")} error={errors.confirm} />

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? <><Loader2 size={18} className="animate-spin" /> Creating account...</> : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
}