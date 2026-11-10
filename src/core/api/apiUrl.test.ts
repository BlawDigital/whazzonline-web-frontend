import { describe, expect, it } from "vitest";
import { normalizeApiUrl } from "./apiUrl";

describe("API build configuration", () => {
  it("normalizes one shared HTTPS base", () => {
    expect(normalizeApiUrl(" https://api.whazzonline.com/// ", true)).toBe(
      "https://api.whazzonline.com",
    );
  });
  it.each([
    undefined,
    "",
    "http://api.whazzonline.com",
    "https://localhost:3000",
    "https://127.0.0.1",
    "https://[::1]",
    "https://user:password@api.example.com",
    "https://api.example.com?key=value",
  ])("rejects unsafe production configuration %s", (value) => {
    expect(() => normalizeApiUrl(value, true)).toThrow();
  });
  it("allows explicit local development", () => {
    expect(normalizeApiUrl("http://localhost:3000")).toBe(
      "http://localhost:3000",
    );
  });
});
