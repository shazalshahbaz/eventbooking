// Har function ghalti ka message deta hai, ya "" agar sab theek ho.
// Ye rules backend ke rules se match karte hain.
export const rules = {
  name: (v) => {
    const s = v.trim();
    if (!s) return "Name is required";
    if (s.length < 2 || s.length > 60) return "Name must be 2 to 60 characters";
    return "";
  },
  email: (v) => {
    const s = v.trim();
    if (!s) return "Email is required";
    if (!/^\S+@\S+\.\S+$/.test(s)) return "Enter a valid email address";
    return "";
  },
  password: (v) => {
    if (!v) return "Password is required";
    if (v.length < 8 || v.length > 72) return "Password must be 8 to 72 characters";
    if (!/[A-Za-z]/.test(v)) return "Password must contain at least one letter";
    if (!/\d/.test(v)) return "Password must contain at least one number";
    return "";
  },
  required: (label) => (v) => (v ? "" : `${label} is required`),
  phone: (v) => {
    if (!v.trim()) return ""; // phone optional hai
    return /^[0-9+\-\s]{7,20}$/.test(v.trim()) ? "" : "Enter a valid phone number";
  },
  confirm: (original) => (v) => {
    if (!v) return "Please confirm your password";
    return v === original ? "" : "Passwords do not match";
  },
};

// schema = { fieldName: ruleFunction }, values = { fieldName: value }
// Wapas: { fieldName: "ghalti" } (sirf wahi fields jin mein ghalti hai)
export const validate = (schema, values) => {
  const errors = {};
  for (const [field, rule] of Object.entries(schema)) {
    const message = rule(values[field] ?? "");
    if (message) errors[field] = message;
  }
  return errors;
};

// Server ka err.errors = [{field, message}] ko { field: message } mein badalta hai
export const fieldErrorsFromApi = (err) => {
  const result = {};
  (err.errors || []).forEach((e) => {
    if (e.field && !result[e.field]) result[e.field] = e.message;
  });
  return result;
};