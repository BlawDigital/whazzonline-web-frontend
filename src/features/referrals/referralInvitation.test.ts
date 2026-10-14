import { describe, expect, it } from "vitest";
import { referralRegistration } from "./referralInvitation";
describe("invitation registration", () => {
  it("carries the invitation into seller and business registration", () => {
    for (const registrationType of ["SELLER", "BUSINESS"] as const)
      expect(
        referralRegistration({ registrationType }, "unique-referral-code"),
      ).toEqual({ registrationType, referralCode: "unique-referral-code" });
  });
  it("keeps buyer signup outside merchant referral qualification", () => {
    expect(
      referralRegistration(
        { registrationType: "BUYER" },
        "unique-referral-code",
      ),
    ).toEqual({ registrationType: "BUYER" });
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
