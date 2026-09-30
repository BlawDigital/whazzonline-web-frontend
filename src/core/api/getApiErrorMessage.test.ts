import { describe, expect, it } from "vitest";

import { getApiErrorMessage } from "./getApiErrorMessage";

describe("getApiErrorMessage", () => {
  it("explains connection and timeout failures without technical language", () => {
    expect(
      getApiErrorMessage(
        { status: "FETCH_ERROR", error: "Failed to fetch" },
        "Try again.",
      ),
    ).toBe(
      "We could not connect to Whazzonline. Check your internet connection and try again.",
    );
    expect(getApiErrorMessage({ status: "TIMEOUT_ERROR" }, "Try again.")).toBe(
      "The connection is taking longer than expected. Please try again.",
    );
  });

  it("never exposes database or server implementation details", () => {
    const error = {
      status: 500,
      data: {
        message: "Prisma unique constraint failed on database.users_email_key",
      },
    };
    expect(getApiErrorMessage(error, "Could not create your account.")).toBe(
      "Whazzonline is temporarily unavailable. Please try again in a moment.",
    );
  });

  it("translates known authentication responses", () => {
    expect(
      getApiErrorMessage(
        { status: 401, data: { message: "Invalid email/phone or password." } },
        "Unable to sign in.",
      ),
    ).toBe(
      "Those login details do not match an account. Check them and try again.",
    );
    expect(
      getApiErrorMessage(
        {
          status: 409,
          data: { message: "An account with this email already exists." },
        },
        "Unable to continue.",
      ),
    ).toBe(
      "An account already uses this email address. Try signing in instead.",
    );
  });

  it("uses the feature fallback for unknown client responses", () => {
    expect(
      getApiErrorMessage(
        { status: 400, data: { message: "SQLSTATE 23505 at users table" } },
        "We could not complete that request. Please check your details and try again.",
      ),
    ).toBe(
      "We could not complete that request. Please check your details and try again.",
    );
  });

  it("explains an unavailable product instead of blaming the connection", () => {
    expect(
      getApiErrorMessage(
        {
          status: 404,
          data: { message: "This product is no longer available." },
        },
        "Check your connection and try again.",
      ),
    ).toContain("Remove it from your cart");
  });
});
