export const formatPrice = (price) =>
  price === 0 ? "Free" : `Rs ${price.toLocaleString("en-US")}`;

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// 2650 => "2.7K"
export const formatCompact = (n) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);