export function referralShareLink(
  value: string,
  origin = import.meta.env.VITE_FRONTEND_URL || "https://whazzonline.com",
) {
  try {
    const incoming = new URL(value);
    if (!/^\/ref\/[a-zA-Z0-9_-]{8,64}\/?$/.test(incoming.pathname)) return "";
    const base = new URL(origin || "https://whazzonline.com");
    if (!["https:", "http:"].includes(base.protocol)) return "";
    return new URL(incoming.pathname, base.origin).href;
  } catch {
    return "";
  }
}
