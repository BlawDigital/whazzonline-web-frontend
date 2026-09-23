import { describe, expect, it } from "vitest";

import { formatPhoneInput, isValidPhone, maskPhone, toInternationalPhone } from "./phone";

describe("phone utilities", () => {
  it("formats and normalises a Nigerian national number", () => {
    expect(formatPhoneInput("08012345678")).toBe("080 123 456 78");
    expect(toInternationalPhone("080 123 456 78")).toBe("+2348012345678");
  });

  it("validates complete national numbers", () => {
    expect(isValidPhone("080 123 456 78")).toBe(true);
    expect(isValidPhone("080 123")).toBe(false);
  });

  it("masks a phone number for the verification screen", () => {
    expect(maskPhone("+2348012345678")).toBe("+234 ********5678");
  });
});
