export type StorefrontDetails = {
  heading?: string;
  representativeTitle?: string;
  phone?: string;
  email?: string;
  handle?: string;
  businessHours?: { label: string; value: string }[];
};
export function readStorefrontDetails(value: unknown): StorefrontDetails {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const object = value as Record<string, unknown>,
    result: StorefrontDetails = {};
  for (const key of [
    "heading",
    "representativeTitle",
    "phone",
    "email",
    "handle",
  ] as const)
    if (typeof object[key] === "string") result[key] = object[key].trim();
  if (Array.isArray(object.businessHours))
    result.businessHours = object.businessHours.flatMap((row) =>
      row &&
      typeof row === "object" &&
      typeof row.label === "string" &&
      typeof row.value === "string" &&
      row.label.trim() &&
      row.value.trim()
        ? [{ label: row.label.trim(), value: row.value.trim() }]
        : [],
    );
  return result;
}
export function parseBusinessHours(text: string) {
  const rows = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (rows.length > 14) throw new Error("Enter up to 14 business-hour rows.");
  return rows.map((line) => {
    const split = line.indexOf("|");
    const label = line.slice(0, split).trim(),
      value = line.slice(split + 1).trim();
    if (split < 1 || !label || !value || label.length > 60 || value.length > 80)
      throw new Error(
        "Write business hours as Days | Opening hours, one row per line.",
      );
    return { label, value };
  });
}
