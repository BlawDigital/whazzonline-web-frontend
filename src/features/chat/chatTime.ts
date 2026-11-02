export function chatTime(value?: string, fallback = "") {
  if (!value || !Number.isFinite(Date.parse(value)))
    return fallback.replace(/\b(am|pm)\b/gi, (period) => period.toUpperCase());
  return new Date(value).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
