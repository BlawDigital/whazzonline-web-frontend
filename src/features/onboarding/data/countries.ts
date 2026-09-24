import {
  getCountries,
  getCountryCallingCode,
  type CountryCode,
} from "libphonenumber-js/min";

export type CountryOption = {
  dialCode: string;
  iso: CountryCode;
  name: string;
};

const displayNames = new Intl.DisplayNames(["en"], { type: "region" });

export const COUNTRY_OPTIONS: CountryOption[] = getCountries()
  .map((iso) => ({
    dialCode: `+${getCountryCallingCode(iso)}`,
    iso,
    name: displayNames.of(iso) ?? iso,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function getCountryByIso(iso: CountryCode) {
  return (
    COUNTRY_OPTIONS.find((country) => country.iso === iso) ??
    COUNTRY_OPTIONS[0]!
  );
}

export function getFlagUrl(iso: CountryCode) {
  return `https://flagcdn.com/w40/${iso.toLowerCase()}.png`;
}
