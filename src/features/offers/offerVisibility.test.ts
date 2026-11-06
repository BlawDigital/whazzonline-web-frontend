import { expect, it } from "vitest";
import { activeOffers, representativeOffer, type Offer } from "./offerModels";
const now = Date.parse("2026-11-06T12:00:00Z");
const offer = (id: string, end: number): Offer => ({
  id,
  type: "PRICE_DISCOUNT",
  status: "ACTIVE",
  startsAt: new Date(now - 60000).toISOString(),
  endsAt: new Date(end).toISOString(),
  products: [],
});
it("keeps a merchant active when another offer has expired and removes only expired offers", () => {
  const ended = offer("ended", now - 1),
    live = offer("live", now + 60000);
  expect(activeOffers([ended, live], now)).toEqual([live]);
  expect(representativeOffer([ended, live], now)).toBe(live);
  expect(activeOffers([live], now + 60000)).toEqual([]);
});
