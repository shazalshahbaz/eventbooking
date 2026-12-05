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