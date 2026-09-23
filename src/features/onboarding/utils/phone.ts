export const NIGERIA_DIAL_CODE = "+234";

export function formatPhoneInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits.replace(/(\d{3})(?=\d)/g, "$1 ").trim();
}

export function toInternationalPhone(value: string) {
  const digits = value.replace(/\D/g, "").replace(/^0/, "");
  return `${NIGERIA_DIAL_CODE}${digits}`;
}

export function isValidPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 10;
}

export function maskPhone(phone: string) {
  return `${phone.slice(0, 4)} ********${phone.slice(-4)}`;
}
