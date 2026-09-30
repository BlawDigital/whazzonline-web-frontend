import { describe, expect, it } from "vitest";

import { resolveMediaUrl } from "./resolveMediaUrl";

describe("resolveMediaUrl", () => {
  it("uses the API origin for uploaded images", () => {
    const origin = new URL(import.meta.env.VITE_API_URL).origin;
    expect(resolveMediaUrl("/uploads/products/bag.jpg")).toBe(
      `${origin}/uploads/products/bag.jpg`,
    );
  });

  it("preserves external, inline, and empty sources", () => {
    expect(resolveMediaUrl("https://images.example.com/bag.jpg")).toBe(
      "https://images.example.com/bag.jpg",
    );
    expect(resolveMediaUrl("data:image/png;base64,AAAA")).toBe(
      "data:image/png;base64,AAAA",
    );
    expect(resolveMediaUrl(null)).toBe("");
  });
});
