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
  it("provides unique indexable metadata for footer destinations", () => {
    const paths = [
      "/vendors",
      "/sell",
      "/business",
      "/brand-protection",
      "/about",
      "/careers",
      "/sustainability",
      "/contact",
      "/privacy-policy",
      "/terms-of-service",
      "/cookie-policy",
      "/support",
      "/shipping-returns",
      "/faqs/question",
      "/payment-methods",
      "/vendor-terms",
    ];
    const metadata = paths.map((path) => getPageMetadata(path));
    expect(metadata.every((page) => page.robots === "index, follow")).toBe(
      true,
    );
    expect(new Set(metadata.map((page) => page.title)).size).toBe(
      metadata.length,
    );
    expect(metadata.every((page) => page.description.length > 30)).toBe(true);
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
