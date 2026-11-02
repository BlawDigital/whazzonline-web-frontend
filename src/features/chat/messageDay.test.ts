import { describe, expect, it } from "vitest";
import { messageDay } from "./messageDay";
describe("message date separators", () => {
  it("groups messages using local calendar dates across month boundaries", () => {
    const now = new Date(2026, 9, 1, 12);
    expect(messageDay(new Date(2026, 9, 1, 1).toISOString(), now)).toBe(
      "Today",
    );
    expect(messageDay(new Date(2026, 8, 30, 23).toISOString(), now)).toBe(
      "Yesterday",
    );
    expect(messageDay(new Date(2026, 8, 29, 10).toISOString(), now)).toContain(
      "2026",
    );
    expect(messageDay("invalid", now)).toBe("");
  });
});
