import { describe, expect, it } from "vitest";
import { parseBusinessHours, readStorefrontDetails } from "./storefrontDetails";

describe("public storefront details", () => {
  it("keeps free-form hours and closed days while trimming input", () => {
    expect(
      parseBusinessHours(" Mon - Fri | 9am - 7pm\nSunday | Closed \n"),
    ).toEqual([
      { label: "Mon - Fri", value: "9am - 7pm" },
      { label: "Sunday", value: "Closed" },
    ]);
    expect(parseBusinessHours("")).toEqual([]);
  });
  it("rejects incomplete and excessively long business hours", () => {
    for (const value of [
      "Sunday",
      "Sunday |",
      "| Closed",
      `Sunday | ${"a".repeat(81)}`,
      Array(15).fill("Day | Closed").join("\n"),
    ])
      expect(() => parseBusinessHours(value)).toThrow();
  });
  it("ignores malformed public data and never invents contact details", () => {
    expect(readStorefrontDetails(null)).toEqual({});
    expect(
      readStorefrontDetails({
        heading: " Story ",
        phone: 1,
        businessHours: [
          null,
          { label: "Sunday", value: "Closed" },
          { label: "Monday", value: 10 },
        ],
      }),
    ).toEqual({
      heading: "Story",
      businessHours: [{ label: "Sunday", value: "Closed" }],
    });
  });
});
