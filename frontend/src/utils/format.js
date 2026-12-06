export const formatPrice = (price) =>
  price === 0 ? "Free" : `Rs ${price.toLocaleString("en-US")}`;

// Card par "starting price" ke liye
export const formatFromPrice = (price) =>
  price === 0 ? "Free" : `From Rs ${price.toLocaleString("en-US")}`;

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const formatLongDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

// 2650 => "2.7K"
export const formatCompact = (n) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

// Booking status ke liye label aur rang (Tailwind classes)
export const bookingStatus = {
  pending: { label: "Awaiting payment", style: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  confirmed: { label: "Confirmed", style: "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300" },
  cancelled: { label: "Cancelled", style: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300" },
  expired: { label: "Expired", style: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300" },
};