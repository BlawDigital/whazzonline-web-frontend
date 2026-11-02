import { describe, expect, it } from "vitest";
import { offerStories } from "./OfferStoryViewer";
import type { Offer } from "./offerModels";
describe("offer story previews", () => {
  const base: Offer = {
    id: "offer",
    type: "PRICE_DISCOUNT",
    status: "ACTIVE",
    startsAt: new Date(Date.now() - 3600000).toISOString(),
    endsAt: new Date(Date.now() + 3600000).toISOString(),
    products: [],
    mediaUrls: ["/offer.png"],
  };
  it("lets merchants view ended and scheduled offers instead of closing at mount", () => {
    const ended = {
      ...base,
      endsAt: new Date(Date.now() - 3600000).toISOString(),
    };
    const scheduled = {
      ...base,
      startsAt: new Date(Date.now() + 1800000).toISOString(),
    };
    expect(offerStories([ended])[0].expiresAt).toBeUndefined();
    expect(offerStories([scheduled])[0].expiresAt).toBeUndefined();
    expect(offerStories([base])[0].expiresAt).toBe(base.endsAt);
  });
  it("retains all media segments when a merchant has multiple offer images", () => {
    const stories = offerStories([
      { ...base, mediaUrls: ["/offer.png", "/offer.mp4"] },
    ]);
    expect(stories.map((story) => story.id)).toEqual(["offer:0", "offer:1"]);
    expect(stories[1].mediaType).toBe("VIDEO");
  });
});
