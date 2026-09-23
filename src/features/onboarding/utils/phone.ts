import {
  AsYouType,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/min";

export function formatPhoneInput(value: string, country: CountryCode) {
  const input = value.replace(/[^\d+]/g, "").slice(0, 18);
  return new AsYouType(country).input(input);
}

export function toInternationalPhone(value: string, country: CountryCode) {
  return parsePhoneNumberFromString(value, country)?.number ?? "";
}

export function isValidPhone(value: string, country: CountryCode) {
  return Boolean(parsePhoneNumberFromString(value, country)?.isValid());
}

export function maskPhone(phone: string) {
  return `${phone.slice(0, 4)} ********${phone.slice(-4)}`;
}
