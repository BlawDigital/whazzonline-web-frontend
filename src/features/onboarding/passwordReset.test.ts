import { describe, expect, it } from "vitest";
import { passwordResetContact, resetSession } from "./passwordReset";
describe("password recovery contacts", () => {
  it("normalizes email and Nigerian or international phone numbers", () => {
    expect(passwordResetContact(" Member@Example.com ", "email")).toEqual({
      email: "member@example.com",
    });
    expect(passwordResetContact("0803 123 4567", "phone")).toEqual({
      phone: "+2348031234567",
    });
    expect(passwordResetContact("+31 6 12345678", "phone")).toEqual({
      phone: "+31612345678",
    });
  });
  it("rejects malformed input and absent recovery sessions", () => {
    expect(passwordResetContact("not-an-email", "email")).toBeNull();
    expect(passwordResetContact("123", "phone")).toBeNull();
    expect(resetSession(null)).toBeNull();
    expect(resetSession({ code: "123456" })).toBeNull();
  });
  it("preserves the contact channel between recovery steps", () => {
    expect(resetSession({ phone: "+2348031234567", code: "123456" })).toEqual({
      phone: "+2348031234567",
    });
    expect(resetSession({ email: "member@example.com", sentAt: 123 })).toEqual({
      email: "member@example.com",
    });
  });
});
