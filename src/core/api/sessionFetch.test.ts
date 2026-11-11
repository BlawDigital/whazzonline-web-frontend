// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  sessionFetch,
  SESSION_EXPIRED_EVENT,
  tokenExpiry,
} from "./sessionFetch";

afterEach(() => vi.unstubAllGlobals());
describe("authentication response handling", () => {
  it.each([undefined, "Bearer expired"])(
    "keeps public success independent of auth state %s",
    async (authorization) => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(Response.json({ items: [] })),
      );
      const handler = vi.fn();
      window.addEventListener(SESSION_EXPIRED_EVENT, handler);
      await sessionFetch("https://api.example.com/merchants/stories", {
        headers: authorization ? { Authorization: authorization } : {},
      });
      expect(handler).not.toHaveBeenCalled();
      window.removeEventListener(SESSION_EXPIRED_EVENT, handler);
    },
  );
  it("expires only the token rejected by a private endpoint", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("", { status: 401 })),
    );
    const handler = vi.fn();
    window.addEventListener(SESSION_EXPIRED_EVENT, handler);
    await sessionFetch(
      new Request("https://api.example.com/auth/me", {
        headers: { Authorization: "Bearer old-token" },
      }),
    );
    expect(handler.mock.calls[0][0].detail).toBe("old-token");
    window.removeEventListener(SESSION_EXPIRED_EVENT, handler);
  });
  it("does not treat a login rejection as an existing-session failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("", { status: 401 })),
    );
    const handler = vi.fn();
    window.addEventListener(SESSION_EXPIRED_EVENT, handler);
    await sessionFetch("https://api.example.com/auth/login", {
      method: "POST",
      headers: { Authorization: "Bearer old-token" },
    });
    expect(handler).not.toHaveBeenCalled();
    window.removeEventListener(SESSION_EXPIRED_EVENT, handler);
  });
  it("reads expired JWT state without throwing on malformed tokens", () => {
    expect(
      tokenExpiry(`header.${btoa(JSON.stringify({ exp: 1 }))}.signature`),
    ).toBe(1000);
    expect(tokenExpiry("invalid")).toBeNull();
  });
});
