import { describe, expect, it } from "vitest";
import { accountDestination } from "./authDestination";

const buyer = {
  registrationType: "BUYER",
  role: "CUSTOMER",
  firstName: "Ada",
  state: "Lagos",
  city: "Ikeja",
};
describe("account routing after authentication", () => {
  it("sends every new buyer through profile completion", () => {
    expect(accountDestination(buyer, { registration: true })).toBe(
      "/profile/complete",
    );
    expect(
      accountDestination({ ...buyer, firstName: null }, { registration: true }),
    ).toBe("/profile/complete");
  });
  it.each(["firstName", "state", "city"] as const)(
    "resumes incomplete buyers missing %s",
    (field) => {
      expect(
        accountDestination(
          { ...buyer, [field]: " " },
          { returnTo: "/checkout" },
        ),
      ).toBe("/profile/complete");
    },
  );
  it("returns a completed buyer to checkout, including its query string", () => {
    expect(
      accountDestination(buyer, { returnTo: "/checkout?source=cart" }),
    ).toBe("/checkout?source=cart");
    expect(accountDestination(buyer)).toBe("/vendors");
  });
  it.each(["SELLER", "BUSINESS"])(
    "keeps %s setup separate from buyer profiles",
    (registrationType) => {
      expect(
        accountDestination({ registrationType }, { registration: true }),
      ).toBe("/seller/setup");
      expect(
        accountDestination({ registrationType, vendorSetupCompleted: true }),
      ).toBe("/vendors");
    },
  );
  it.each([
    "//example.com",
    "https://example.com",
    "/auth/login",
    "/onboarding?screen=1",
    "/\\example.com",
    "/",
  ])("does not return to an unsafe or authentication path: %s", (returnTo) => {
    expect(accountDestination(buyer, { returnTo })).toBe("/vendors");
  });
});
