import { describe, expect, it } from "vitest";

import {
  formatPhoneInput,
  isValidPhone,
  maskPhone,
  toInternationalPhone,
} from "./phone";

describe("phone utilities", () => {
  it("formats and normalises a Nigerian national number", () => {
    expect(formatPhoneInput("08012345678", "NG")).toBe("0801 234 5678");
    expect(toInternationalPhone("0801 234 5678", "NG")).toBe("+2348012345678");
  });

  it("validates complete national numbers", () => {
    expect(isValidPhone("0801 234 5678", "NG")).toBe(true);
    expect(isValidPhone("080 123", "NG")).toBe(false);
  });

  it("normalises Nigerian numbers with or without the leading zero identically", () => {
    expect(toInternationalPhone("09054531822", "NG")).toBe("+2349054531822");
    expect(toInternationalPhone("9054531822", "NG")).toBe("+2349054531822");
  });

  it("masks a phone number for the verification screen", () => {
    expect(maskPhone("+2348012345678")).toBe("+234 ********5678");
  });
});
