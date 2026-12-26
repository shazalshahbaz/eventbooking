import { useState } from "react";
import { CheckCircle2, Loader2, Lock, Mail, Phone, User } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import FormField from "../components/ui/FormField.jsx";
import Button from "../components/ui/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import PreferencesCard from "../components/profile/PreferencesCard.jsx";
import { changePassword, updateProfile } from "../services/auth.service.js";
import { fieldErrorsFromApi, rules, validate } from "../utils/validators.js";

const Card = ({ title, text, children }) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900">
    <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">{title}</h2>
    {text && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{text}</p>}
    <div className="mt-5">{children}</div>
  </section>
);

const Notice = ({ type, children }) => (
  <p
    role={type === "error" ? "alert" : "status"}
    className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
      type === "error"
        ? "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300"
        : "bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300"
    }`}
  >
    {type === "success" && <CheckCircle2 size={16} aria-hidden="true" />}
    {children}
  </p>
);

function ProfileForm() {
  const { user, setUser } = useAuth();
  const [values, setValues] = useState({ name: user.name, phone: user.phone || "" });
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: "" }));
    setNotice(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate({ name: rules.name, phone: rules.phone }, values);
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      const updated = await updateProfile({ name: values.name.trim(), phone: values.phone.trim() });
      setUser(updated);
      setNotice({ type: "success", text: "Profile updated" });
    } catch (err) {
      const fieldErrors = fieldErrorsFromApi(err);
      setErrors(fieldErrors);
      if (!Object.keys(fieldErrors).length) setNotice({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Personal information" text="Update your name and phone number.">
      <form onSubmit={submit} noValidate className="space-y-4">
        {notice && <Notice type={notice.type}>{notice.text}</Notice>}
        <FormField id="email" label="Email" icon={Mail} value={user.email} readOnly disabled
          hint="Email cannot be changed." onChange={() => {}} />
        <FormField id="name" label="Full name" icon={User} autoComplete="name" value={values.name}
          onChange={set("name")} error={errors.name} />
        <FormField id="phone" label="Phone (optional)" icon={Phone} autoComplete="tel" placeholder="0300-1234567"
          value={values.phone} onChange={set("phone")} error={errors.phone} />
        <Button type="submit" disabled={saving}>
          {saving ? <><Loader2 size={16} className="animate-spin" /> Saving...</> : "Save changes"}
        </Button>
      </form>
    </Card>
  );
}

function PasswordForm() {
  const empty = { currentPassword: "", newPassword: "", confirm: "" };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: "" }));
    setNotice(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = validate(
      {
        currentPassword: rules.required("Current password"),
        newPassword: rules.password,
        confirm: rules.confirm(values.newPassword),
      },
      values
    );
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      const message = await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      setValues(empty);
      setNotice({ type: "success", text: `${message}. Other devices were logged out.` });
    } catch (err) {
      const fieldErrors = fieldErrorsFromApi(err);
      setErrors(fieldErrors);
      if (!Object.keys(fieldErrors).length) setNotice({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Change password" text="You will stay logged in here, other devices will be logged out.">
      <form onSubmit={submit} noValidate className="space-y-4">
        {notice && <Notice type={notice.type}>{notice.text}</Notice>}
        <FormField id="currentPassword" label="Current password" type="password" icon={Lock}
          autoComplete="current-password" value={values.currentPassword}
          onChange={set("currentPassword")} error={errors.currentPassword} />
        <FormField id="newPassword" label="New password" type="password" icon={Lock} autoComplete="new-password"
          hint="Use 8+ characters with a letter and a number." value={values.newPassword}
          onChange={set("newPassword")} error={errors.newPassword} />
        <FormField id="confirm" label="Confirm new password" type="password" icon={Lock}
          autoComplete="new-password" value={values.confirm} onChange={set("confirm")} error={errors.confirm} />
        <Button type="submit" disabled={saving}>
          {saving ? <><Loader2 size={16} className="animate-spin" /> Updating...</> : "Update password"}
        </Button>
      </form>
    </Card>
  );
}

export default function Profile() {
  const { user, logout, logoutAll } = useAuth();

  return (
    <Container className="py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">My profile</h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          {user.email} • <span className="font-semibold capitalize">{user.role}</span>
        </p>
      </div>

      <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
        <ProfileForm />
        <PasswordForm />
        <Card title="Sessions" text="Log out of this device, or every device where you are signed in.">
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={logout}>Log out</Button>
            <Button variant="ghost" onClick={logoutAll}>Log out of all devices</Button>
          </div>
        </Card>
      </div>
    </Container>
  );
}