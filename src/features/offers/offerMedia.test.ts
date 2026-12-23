import { describe, expect, it } from "vitest";
import { offerMediaUrls, type Offer } from "./offerModels";
import { offerStories } from "./OfferStoryViewer";

const offer = (id: string): Offer => ({
  id,
  type: "PRICE_DISCOUNT",
  status: "ACTIVE",
  startsAt: "2026-12-01",
  endsAt: "2027-01-01",
  vendorProfile: {
    userId: "merchant",
    storeName: "Store",
    bannerUrl: "/store.jpg",
    logoUrl: "/logo.jpg",
  },
  products: [
    {
      id: `${id}-product`,
      name: id,
      unitPrice: 1000,
      quantity: 1,
      status: "ACTIVE",
      category: "Fashion",
      imageUrls: [`/${id}-product.jpg`],
    },
  ],
});
describe("offer media selection", () => {
  it("uses the linked product instead of the store banner when no offer image was uploaded", () => {
    expect(offerMediaUrls(offer("first"))).toEqual(["/first-product.jpg"]);
  });
  it("keeps uploaded offer media ahead of product images", () => {
    expect(
      offerMediaUrls({
        ...offer("first"),
        mediaUrls: ["/offer.jpg", "/offer.mp4"],
      }),
    ).toEqual(["/offer.jpg", "/offer.mp4"]);
  });
  it("keeps each offer's fallback attached to its own product within a merchant playlist", () => {
    expect(
      offerStories([offer("first"), offer("second")]).map(
        ({ id, mediaUrl }) => ({ id, mediaUrl }),
      ),
    ).toEqual([
      { id: "first:0", mediaUrl: "/first-product.jpg" },
      { id: "second:0", mediaUrl: "/second-product.jpg" },
    ]);
  });
  it("skips blank uploads and images, searching only the linked products", () => {
    const value = offer("first");
    value.mediaUrls = ["", " "];
    value.products.unshift({
      ...value.products[0],
      id: "no-photo",
      imageUrls: [""],
    });
    expect(offerMediaUrls(value)).toEqual(["/first-product.jpg"]);
  });
  it("does not substitute store imagery when linked products have no images", () => {
    expect(offerMediaUrls({ ...offer("first"), products: [] })).toEqual([""]);
  });
});
