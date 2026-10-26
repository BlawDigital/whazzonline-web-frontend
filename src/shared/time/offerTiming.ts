export function remainingOfferTime(
  value: string,
  now = Date.now(),
  action = "ends",
) {
  const milliseconds = Date.parse(value) - now;
  if (!Number.isFinite(milliseconds)) return "";
  if (milliseconds <= 0)
    return action === "starts" ? "Offer active" : "Offer ended";
  const minutes = Math.max(1, Math.floor(milliseconds / 60000));
  const [amount, unit] =
    minutes >= 1440
      ? [Math.floor(minutes / 1440), "day"]
      : minutes >= 60
        ? [Math.floor(minutes / 60), "hour"]
        : [minutes, minutes === 1 ? "min" : "minute"];
  return `Offer ${action} in ${amount} ${unit}${amount === 1 ? "" : "s"}`;
}
