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
  if (days > 0)
    return `Offer ${action} in ${days} day${days === 1 ? "" : "s"}`;
  if (hours > 0)
    return `Offer ${action} in ${hours} hour${hours === 1 ? "" : "s"}`;
  return `Offer ${action} in ${minutes} ${minutes === 1 ? "min" : "minutes"}`;
}
