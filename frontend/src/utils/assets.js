const origin = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, "");

export const assetUrl = (path) => {
  if (!path) return "";
  return path.startsWith("http") ? path : `${origin}${path}`;
};