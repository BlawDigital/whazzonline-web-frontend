import { describe, expect, it } from "vitest";
import {
  nextStatus,
  normalizeOrderStatus,
  normalizeSellerOrder,
} from "./orderPresentation";
import type { OrderStatus, SellerOrder } from "./types";

describe("seller order status compatibility", () => {
  it("moves legacy pickup statuses forward instead of resetting to processing", () => {
    for (const status of ["ready_for_pickup", "ready-for-pickup", "ready"]) {
      expect(nextStatus(status as OrderStatus)).toBe("out_for_delivery");
    }
    expect(nextStatus("processing")).toBe("ready");
    expect(nextStatus("out_for_delivery")).toBe("delivered");
  });
  it("never offers processing for an unknown or terminal status", () => {
    for (const status of ["unknown", "pending", "rejected", "delivered"]) {
      expect(nextStatus(status as OrderStatus)).toBeUndefined();
    }
  });
  it("normalizes history as well as the current status without changing the source", () => {
    const source = {
      status: "ready_for_pickup",
      history: [{ status: "ready-for-pickup" }],
    } as unknown as SellerOrder;
    const order = normalizeSellerOrder(source);
    expect(order.status).toBe("ready");
    expect(order.history[0].status).toBe("ready");
    expect(source.status).toBe("ready_for_pickup");
    expect(normalizeOrderStatus("accepted")).toBe("processing");
  });
});
