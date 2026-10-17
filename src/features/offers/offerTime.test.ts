import { describe, expect, it } from "vitest";
import {
  formatOfferDate,
  offerCountdown,
  offerTime,
  type Offer,
} from "./offerModels";
describe("readable offer timing", () => {
  const now = Date.parse("2026-10-17T10:00:00Z");
  it("counts down through days, hours, minutes and seconds without negative values", () => {
    expect(offerCountdown("2026-10-18T11:02:03Z", now)).toBe("1d 01h 02m 03s");
    expect(offerCountdown("2026-10-17T10:00:01Z", now)).toBe("00h 00m 01s");
    expect(offerCountdown("2026-10-17T10:00:00Z", now)).toBe("Ended");
    expect(offerCountdown("invalid", now)).toBe("Time unavailable");
  });
  it("shows a named month and time instead of an ISO timestamp", () => {
    expect(formatOfferDate("2026-10-18T10:00:00Z")).toMatch(/18 Oct 2026/);
    expect(formatOfferDate("invalid")).toBe("Date unavailable");
  });
  it("distinguishes scheduled, live, expired and draft offers", () => {
    const offer = {
      status: "ACTIVE",
      startsAt: "2026-10-17T09:00:00Z",
      endsAt: "2026-10-17T10:00:02Z",
    } as Offer;
    expect(offerTime(offer, now)).toBe("Ends in 00h 00m 02s");
    expect(offerTime({ ...offer, status: "DRAFT" }, now)).toBe("Draft");
    expect(offerTime(offer, now + 2000)).toBe("Ended");
    expect(
      offerTime(
        {
          ...offer,
          startsAt: "2026-10-18T10:00:00Z",
          endsAt: "2026-10-19T10:00:00Z",
        },
        now,
      ),
    ).toContain("Starts 18 Oct 2026");
  });
});
