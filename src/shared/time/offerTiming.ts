export function remainingOfferTime(
  value: string,
  now = Date.now(),
  action = "ends",
) {
  const milliseconds = Date.parse(value) - now;
  if (!Number.isFinite(milliseconds)) return "";
  if (milliseconds <= 0)
    return action === "starts" ? "Offer active" : "Offer ended";
  const minutes = Math.max(1, Math.ceil(milliseconds / 60000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  return `Offer ${action} in ${days}d ${String(hours).padStart(2, "0")}h ${String(minutes % 60).padStart(2, "0")}m`;
}
