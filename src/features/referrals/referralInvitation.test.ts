import { describe, expect, it } from "vitest";
import { referralRegistration, referralSignupPath } from "./referralInvitation";
describe("invitation registration", () => {
  it("opens the registered signup route with the selected account type and invitation", () => {
    for (const role of ["buyer", "seller"] as const) {
      const url = new URL(
        referralSignupPath("ABCD2345", role),
        "https://whazzonline.com",
      );
      expect(url.pathname).toBe("/auth/register");
      expect(url.searchParams.get("role")).toBe(role);
      expect(url.searchParams.get("ref")).toBe("ABCD2345");
    }
  });
  it("carries the invitation into every registration type", () => {
    for (const registrationType of ["BUYER", "SELLER", "BUSINESS"] as const)
      expect(
        referralRegistration({ registrationType }, "unique-referral-code"),
      ).toEqual({ registrationType, referralCode: "unique-referral-code" });
  });
  it("does not send absent or malformed invitation codes", () => {
    for (const code of [
      null,
      "a",
      "https://whazzonline.com/ref/code",
      "abc defgh",
    ])
      expect(
        referralRegistration({ registrationType: "SELLER" }, code),
      ).toEqual({ registrationType: "SELLER" });
  });
});
