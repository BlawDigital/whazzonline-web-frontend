import { describe, expect, it } from "vitest";

import { isValidEmail, normalizeEmail, validateSignupPassword } from "./email";

describe("email authentication validation", () => {
  it("normalises email addresses before API submission", () => {
    expect(normalizeEmail("  Buyer@Example.COM ")).toBe("buyer@example.com");
    expect(isValidEmail("buyer@example.com")).toBe(true);
    expect(isValidEmail("buyer@invalid")).toBe(false);
  });

  it("requires a strong signup password", () => {
    expect(validateSignupPassword("short")).toBe("Use at least 8 characters.");
    expect(validateSignupPassword("NoNumbers!")).toBe(
      "Include at least one number.",
    );
    expect(validateSignupPassword("NoSpecial1")).toBe(
      "Include at least one special character.",
    );
    expect(validateSignupPassword("Secure#123")).toBeNull();
  });
});
