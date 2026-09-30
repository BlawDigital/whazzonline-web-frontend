import { describe, expect, it } from "vitest";

import { mapMarketplaceCatalog } from "./useMarketplaceCatalog";

describe("marketplace catalog mapping", () => {
  it("uses real backend product and seller IDs and prices", () => {
    const result = mapMarketplaceCatalog({
      products: [
        {
          id: "06fc90a2-1280-406a-95b0-db24ef07d4e8",
          vendorId: "2a57bc71-1cf1-43b4-905d-f41e33398346",
          name: "Handbag",
          category: "fashion",
          imageUri: "/uploads/bag.jpg",
          price: "₦94,949",
          salePrice: "₦80,000",
          likeCount: 3,
          variants: [{ color: "red", size: "M" }],
        },
      ],
      vendors: [
        {
          id: "2a57bc71-1cf1-43b4-905d-f41e33398346",
          name: "Store",
          coverUri: "/uploads/vendors/banner.jpg",
          logoUri: "/uploads/vendors/logo.jpg",
          location: "Lagos, Nigeria",
          trustReviewCount: 2,
        },
      ],
    });
    expect(result.products[0]).toMatchObject({
      id: "06fc90a2-1280-406a-95b0-db24ef07d4e8",
      vendorId: "2a57bc71-1cf1-43b4-905d-f41e33398346",
      price: 80000,
      originalPrice: 94949,
      colors: ["red"],
      sizes: ["M"],
    });
    expect(result.vendors[0]).toMatchObject({
      id: "2a57bc71-1cf1-43b4-905d-f41e33398346",
      trustCount: 2,
      loves: 3,
    });
    expect(result.products[0].image).toBe(
      `${import.meta.env.VITE_API_URL}/uploads/bag.jpg`,
    );
    expect(result.vendors[0].logo).toBe(
      `${import.meta.env.VITE_API_URL}/uploads/vendors/logo.jpg`,
    );
  });
});
