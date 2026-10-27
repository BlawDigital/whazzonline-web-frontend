import { describe, expect, it } from "vitest";
import type { ServerOrder } from "../../api/commerce.api";
import { pendingTrustees } from "./pendingTrustees";
const order = (id: string, vendors = ["shop"]): ServerOrder => ({
  id,
  status: "delivered",
  paymentStatus: "paid",
  deliveryAddress: "Lagos",
  total: 100,
  completedAt: "2026-10-26T10:00:00Z",
  buyerConfirmedAt: "2026-10-26T11:00:00Z",
  items: vendors.map((vendorId) => ({
    id: `${id}-${vendorId}`,
    vendorId,
    vendorName: vendorId,
    productId: "product",
    name: "Product",
    unitPrice: 100,
    quantity: 1,
    imageUri: "",
    deliveryAddress: "Lagos",
  })),
});
describe("persistent trustee reminders", () => {
  it("waits for buyer confirmation, payment and successful delivery", () => {
    expect(
      pendingTrustees([
        { ...order("merchant-delivered"), buyerConfirmedAt: undefined },
        { ...order("unpaid"), paymentStatus: "pending" },
        { ...order("rejected"), status: "rejected" },
      ]),
    ).toEqual([]);
    expect(pendingTrustees([order("received")])).toMatchObject([
      { orderId: "received", merchantId: "shop" },
    ]);
  });
  it("keeps each merchant until a saved trustee relationship exists, including another order", () => {
    const received = order("received", ["shop", "other"]);
    expect(pendingTrustees([received])).toHaveLength(2);
    expect(
      pendingTrustees([
        received,
        { ...order("older"), trustedVendorIds: ["shop"] },
      ]),
    ).toMatchObject([{ merchantId: "other" }]);
  });
  it("uses one latest confirmed order per merchant and includes all merchants in one order", () => {
    const newer = {
      ...order("new", ["shop", "other"]),
      buyerConfirmedAt: "2026-10-26T12:00:00Z",
    };
    const result = pendingTrustees([order("old", ["shop", "shop"]), newer]);
    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({ orderId: "new", merchantId: "shop" });
  });
  it("does not prompt for a rejected merchant in a mixed order", () => {
    expect(
      pendingTrustees([
        {
          ...order("mixed", ["shop", "rejected"]),
          reviewableVendorIds: ["shop"],
        },
      ]),
    ).toMatchObject([{ merchantId: "shop" }]);
  });
});
