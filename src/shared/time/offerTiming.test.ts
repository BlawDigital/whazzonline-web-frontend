import { describe, it, expect } from "vitest";
import { remainingOfferTime } from "./offerTiming";
describe("buyer offer labels", () => {
  const now = Date.parse("2026-10-26T12:00:00Z");
  it("uses the requested units and singular wording", () => {
    for (const [minutes, label] of [
      [4320, "3 days"],
      [1440, "1 day"],
      [240, "4 hours"],
      [60, "1 hour"],
      [43, "43 minutes"],
      [1, "1 min"],
    ] as const)
      expect(
        remainingOfferTime(new Date(now + minutes * 60000).toISOString(), now),
      ).toBe(`Offer ends in ${label}`);
    expect(remainingOfferTime(new Date(now - 1).toISOString(), now)).toBe(
      "Offer ended",
    );
    expect(remainingOfferTime("invalid", now)).toBe("");
  });
});
