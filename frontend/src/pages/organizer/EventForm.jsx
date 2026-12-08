import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, MapPin } from "lucide-react";
import Button from "../../components/ui/Button.jsx";
import FormField from "../../components/ui/FormField.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import EventStatusBadge from "../../components/organizer/EventStatusBadge.jsx";
import ImageUploader from "../../components/organizer/ImageUploader.jsx";
import TicketFields, { emptyTicket } from "../../components/organizer/TicketFields.jsx";
import { categories } from "../../data/categories.js";
import { assetUrl } from "../../utils/assets.js";
import {
  createOwnEvent, getOwnEvent, removeBanner, updateOwnEvent, uploadBanner,
} from "../../services/organizer.service.js";

// ISO <-> <input type="datetime-local"> (local time)
const toLocalInput = (iso) => {
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const toIso = (local) => new Date(local).toISOString();

const blank = {
  title: "", description: "", category: "music", city: "", venue: "",
  startDate: "", endDate: "", highlights: "",
};

const areaClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-white/15 dark:bg-navy-950 dark:text-white dark:[color-scheme:dark]";

function validate(v, tickets) {
  const errors = {};
  const ticketErrors = {};
  if (v.title.trim().length < 3) errors.title = "Title must be at least 3 characters";
  if (v.description.trim().length < 10) errors.description = "Description must be at least 10 characters";
  if (v.city.trim().length < 2) errors.city = "City is required";
  if (v.venue.trim().length < 2) errors.venue = "Venue is required";
  if (!v.startDate) errors.startDate = "Start date and time is required";
  if (!v.endDate) errors.endDate = "End date and time is required";
  if (v.startDate && v.endDate && new Date(v.endDate) <= new Date(v.startDate)) {
    errors.endDate = "End must be after the start";
  }

  const names = new Set();
  tickets.forEach((t, i) => {
    const key = t.name.trim().toLowerCase();
    if (!key) ticketErrors[i] = "Ticket name is required";
    else if (names.has(key)) ticketErrors[i] = "Ticket names must be unique";
    else if (!/^\d+$/.test(String(t.price))) ticketErrors[i] = "Price must be a whole number (0 or more)";
    else if (!/^\d+$/.test(String(t.capacity)) || Number(t.capacity) < 1) ticketErrors[i] = "Quantity must be 1 or more";
    else if (Number(t.capacity) < t.sold) ticketErrors[i] = `Quantity cannot be below ${t.sold} (already sold or held)`;
    names.add(key);
  });
  if (Object.keys(ticketErrors).length) errors.tickets = ticketErrors;
  return errors;
}

export default function EventForm() {
  const { id } = useParams(); // id ho to edit, warna create
  const isEdit = !!id;
  const navigate = useNavigate();

  const [values, setValues] = useState(blank);
  const [tickets, setTickets] = useState([emptyTicket()]);
  const [original, setOriginal] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [saved, setSaved] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);

  const [bannerUrl, setBannerUrl] = useState(""); // server par maujood
  const [pendingFile, setPendingFile] = useState(null); // create mode: abhi upload nahi hui
  const [pendingPreview, setPendingPreview] = useState("");
  const [imageBusy, setImageBusy] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    let ignore = false;
    getOwnEvent(id)
      .then((e) => {
        if (ignore) return;
        setOriginal(e);
        setValues({
          title: e.title, description: e.description, category: e.category, city: e.city, venue: e.venue,
          startDate: toLocalInput(e.startDate), endDate: toLocalInput(e.endDate),
          highlights: (e.highlights || []).join("\n"),
        });
        setTickets(e.tickets.map((t) => ({
          _id: t._id, name: t.name, description: t.description || "",
          price: String(t.price), capacity: String(t.capacity), sold: t.sold,
        })));
        setBannerUrl(e.bannerUrl || "");
      })
      .catch((err) => !ignore && setLoadError(err.message))
      .finally(() => !ignore && setLoading(false));
    return () => { ignore = true; };
  }, [id, isEdit]);

  // Preview ka URL saaf karna
  useEffect(() => () => pendingPreview && URL.revokeObjectURL(pendingPreview), [pendingPreview]);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: "" }));
    setSaved("");
  };

  const handleSelect = async (file) => {
    setFormError("");
    if (!isEdit) {
      setPendingFile(file);
      setPendingPreview(URL.createObjectURL(file));
      return;
    }
    setImageBusy(true);
    try {
      setBannerUrl(await uploadBanner(id, file));
      setSaved("Banner updated");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setImageBusy(false);
    }
  };

  const handleRemove = async () => {
    if (!isEdit) {
      setPendingFile(null);
      setPendingPreview("");
      return;
    }
    setImageBusy(true);
    try {
      await removeBanner(id);
      setBannerUrl("");
      setSaved("Banner removed");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setImageBusy(false);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaved("");
    const found = validate(values, tickets);
    setErrors(found);
    if (Object.keys(found).length) return;

    const highlights = values.highlights.split("\n").map((h) => h.trim()).filter(Boolean).slice(0, 8);
    const ticketPayload = tickets.map((t) => ({
      ...(t._id ? { _id: t._id } : {}),
      name: t.name.trim(),
      description: t.description.trim(),
      price: Number(t.price),
      capacity: Number(t.capacity),
    }));

    setSaving(true);
    try {
      if (isEdit) {
        const payload = {
          title: values.title.trim(), description: values.description.trim(), category: values.category,
          city: values.city.trim(), venue: values.venue.trim(), highlights, tickets: ticketPayload,
        };
        // Tareekh sirf tab bhejte hain jab badli ho (purani tareekh par "future" ka rule na lage)
        if (values.startDate !== toLocalInput(original.startDate)) payload.startDate = toIso(values.startDate);
        if (values.endDate !== toLocalInput(original.endDate)) payload.endDate = toIso(values.endDate);

        const updated = await updateOwnEvent(id, payload);
        setOriginal(updated);
        setTickets(updated.tickets.map((t) => ({
          _id: t._id, name: t.name, description: t.description || "",
          price: String(t.price), capacity: String(t.capacity), sold: t.sold,
        })));
        setSaved("Changes saved");
      } else {
        const created = await createOwnEvent({
          title: values.title.trim(), description: values.description.trim(), category: values.category,
          city: values.city.trim(), venue: values.venue.trim(),
          startDate: toIso(values.startDate), endDate: toIso(values.endDate),
          highlights, tickets: ticketPayload,
        });
        if (pendingFile) {
          try {
            await uploadBanner(created._id, pendingFile);
          } catch {
            // Event ban gaya, sirf tasveer fail: edit page par retry
            return navigate(`/organizer/events/${created._id}/edit`, { replace: true });
          }
        }
        navigate("/organizer/events", { replace: true });
      }
    } catch (err) {
      setFormError(err.message);
      // Server ki field ghaltiyan bhi dikhao
      if (err.errors?.length) setFormError(`${err.message}: ${err.errors.map((x) => x.message).join(". ")}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center" role="status" aria-label="Loading">
        <Loader2 className="animate-spin text-brand-600" size={32} />
      </div>
    );
  }
  if (loadError) return <ErrorState message={loadError} />;

  const cancelled = original?.status === "cancelled";
  const preview = pendingPreview || assetUrl(bannerUrl);

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      <div>
        <Link to="/organizer/events" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-400">
          <ArrowLeft size={16} aria-hidden="true" /> My events
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight text-navy-900 dark:text-white">
            {isEdit ? "Edit event" : "New event"}
          </h1>
          {original && <EventStatusBadge status={original.status} />}
        </div>
        {!isEdit && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">New events start as a draft. Publish them from My events.</p>}
      </div>

      {cancelled && (
        <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
          This event is cancelled and cannot be edited.
        </p>
      )}

      <fieldset disabled={cancelled || saving} className="space-y-8">
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900">
          <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Basic details</h2>
          <FormField id="title" label="Title" value={values.title} onChange={set("title")} error={errors.title} maxLength={120} />

          <div>
            <label htmlFor="description" className="mb-1.5 block text-sm font-semibold text-navy-900 dark:text-slate-200">Description</label>
            <textarea id="description" rows={5} value={values.description} onChange={set("description")} maxLength={5000}
              aria-invalid={!!errors.description} className={areaClass} />
            {errors.description && <p role="alert" className="mt-1.5 text-sm text-red-600 dark:text-red-400">{errors.description}</p>}
          </div>

          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-semibold text-navy-900 dark:text-slate-200">Category</label>
            <select id="category" value={values.category} onChange={set("category")} className={areaClass}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="highlights" className="mb-1.5 block text-sm font-semibold text-navy-900 dark:text-slate-200">Highlights (one per line, up to 8)</label>
            <textarea id="highlights" rows={3} value={values.highlights} onChange={set("highlights")} className={areaClass}
              placeholder={"Live music\nFood stalls"} />
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900">
          <h2 className="text-lg font-extrabold text-navy-900 dark:text-white">Date, time and location</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="startDate" label="Starts" type="datetime-local" value={values.startDate}
              onChange={set("startDate")} error={errors.startDate} />
            <FormField id="endDate" label="Ends" type="datetime-local" value={values.endDate}
              onChange={set("endDate")} error={errors.endDate} />
            <FormField id="city" label="City" icon={MapPin} value={values.city} onChange={set("city")} error={errors.city} />
            <FormField id="venue" label="Venue" value={values.venue} onChange={set("venue")} error={errors.venue} />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900">
          <TicketFields tickets={tickets} onChange={(t) => { setTickets(t); setSaved(""); }} errors={errors.tickets} />
        </section>
      </fieldset>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-navy-900">
        <ImageUploader previewUrl={preview} onSelect={handleSelect} onRemove={handleRemove} busy={imageBusy || cancelled} />
        {!isEdit && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">The image uploads when you save the event.</p>}
      </section>

      {formError && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{formError}</p>
      )}
      {saved && (
        <p role="status" className="rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">{saved}</p>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={saving || cancelled}>
          {saving ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : isEdit ? "Save changes" : "Create event"}
        </Button>
        {isEdit && <Button to={`/organizer/events/${id}/attendees`} variant="outline" size="lg">View attendees</Button>}
      </div>
    </form>
  );
}