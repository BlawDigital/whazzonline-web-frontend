import { isValidPhone, toInternationalPhone } from "./utils/phone";
export type PasswordResetContact =
  { email: string; phone?: never } | { phone: string; email?: never };
export function passwordResetContact(
  value: string,
  method: "email" | "phone",
): PasswordResetContact | null {
  const contact = value.trim();
  if (method === "email")
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
      ? { email: contact.toLowerCase() }
      : null;
  return isValidPhone(contact, "NG")
    ? { phone: toInternationalPhone(contact, "NG") }
    : null;
}
export function resetSession(value: unknown): PasswordResetContact | null {
  if (!value || typeof value !== "object") return null;
  if ("phone" in value && typeof value.phone === "string")
    return passwordResetContact(value.phone, "phone");
  if ("email" in value && typeof value.email === "string")
    return passwordResetContact(value.email, "email");
  return null;
}
