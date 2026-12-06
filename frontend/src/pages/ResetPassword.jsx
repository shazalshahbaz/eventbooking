import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, Loader2, Lock } from "lucide-react";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import FormField from "../components/ui/FormField.jsx";
import Button from "../components/ui/Button.jsx";
import { resetPassword } from "../services/auth.service.js";
import { fieldErrorsFromApi, rules, validate } from "../utils/validators.js";

export default function ResetPassword() {
  const { token } = useParams();
  const [values, setValues] = useState({ password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: "" }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    const found = validate({ password: rules.password, confirm: rules.confirm(values.password) }, values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await resetPassword(token, values.password);
      setDone(true);
    } catch (err) {
      const fieldErrors = fieldErrorsFromApi(err);
      // "token" ki ghalti password field ke neeche nahi, upar dikhao
      if (fieldErrors.token) setFormError("This reset link is invalid.");
      else if (Object.keys(fieldErrors).length) setErrors(fieldErrors);
      else setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password you have not used before.">
      {done ? (
        <div role="status" className="rounded-2xl bg-teal-50 p-5 text-center dark:bg-teal-500/10">
          <CheckCircle2 size={32} className="mx-auto text-teal-600 dark:text-teal-300" aria-hidden="true" />
          <p className="mt-3 font-semibold text-teal-800 dark:text-teal-200">Password updated</p>
          <Button to="/login" className="mt-4">Log in</Button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="space-y-4">
          {formError && (
            <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
              {formError}{" "}
              <Link to="/forgot-password" className="font-semibold underline">Request a new link</Link>
            </div>
          )}
          <FormField id="password" label="New password" type="password" icon={Lock} autoComplete="new-password"
            hint="Use 8+ characters with a letter and a number." value={values.password}
            onChange={set("password")} error={errors.password} />
          <FormField id="confirm" label="Confirm new password" type="password" icon={Lock} autoComplete="new-password"
            value={values.confirm} onChange={set("confirm")} error={errors.confirm} />
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : "Update password"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}