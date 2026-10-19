import { describe, expect, it } from "vitest";
import {
  canConfirmDelivery,
  orderWithinDays,
  purchaseStatus,
} from "./orderPresentation";
describe("purchase states and receipt eligibility", () => {
  it.each([
    ["confirmed", "new"],
    ["pending", "new"],
    ["accepted", "ongoing"],
    ["ready_for_pickup", "ongoing"],
    ["in-transit", "ongoing"],
    ["delivered", "completed"],
    ["cancelled", "rejected"],
    ["rejected", "rejected"],
    ["unrecognized", "unknown"],
  ])("presents %s as %s", (raw, label) =>
    expect(purchaseStatus(raw)).toBe(label),
  );
  it("does not complete unpaid, new, rejected or delivered orders", () => {
    for (const status of [
      "confirmed",
      "pending",
      "rejected",
      "cancelled",
      "delivered",
    ])
      expect(canConfirmDelivery({ status, paymentStatus: "paid" })).toBe(false);
    expect(
      canConfirmDelivery({ status: "ready", paymentStatus: "partial" }),
    ).toBe(false);
    expect(
      canConfirmDelivery({ status: "out_for_delivery", paymentStatus: "paid" }),
    ).toBe(true);
  });
  it("filters by the creation date without hiding historical orders under all time", () => {
    const now = Date.parse("2026-10-17T10:00:00Z");
    expect(orderWithinDays("2026-09-18T10:00:00Z", "30", now)).toBe(true);
    expect(orderWithinDays("2026-08-18T10:00:00Z", "30", now)).toBe(false);
    expect(orderWithinDays(undefined, "all", now)).toBe(true);
    expect(orderWithinDays("invalid", "30", now)).toBe(false);
  });
});
