import { describe, expect, it } from "vitest";
import { getPageMetadata } from "./pageMetadata";

describe("page metadata", () => {
  it("keeps public stores, products and catalog routes indexable", () => {
    for (const path of [
      "/",
      "/vendors",
      "/vendors/store-id",
      "/vendors/store-id/products/product-id",
      "/marketplace",
      "/offers",
    ])
      expect(getPageMetadata(path).robots).toBe("index, follow");
    expect(getPageMetadata("/offers").title).toBe("Offers | Whazzonline");
  });
  it("excludes private and authentication routes, including nested pages", () => {
    for (const path of [
      "/auth/login",
      "/profile",
      "/profile/complete/2",
      "/seller/products/new",
      "/checkout/payment",
      "/cart",
      "/chat/conversation-id",
      "/orders/order-id",
    ])
      expect(getPageMetadata(path).robots).toBe("noindex, nofollow");
    expect(getPageMetadata("/vendors/seller").robots).toBe("index, follow");
  });
});
