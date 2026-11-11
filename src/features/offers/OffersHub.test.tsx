// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { OffersHub } from "./OffersHub";
import type { FeedOffer } from "./offerModels";
const data = vi.hoisted(() => ({ offers: [] as FeedOffer[] }));
vi.mock("../seller/api/sellerApi", () => ({
  sellerRequest: async (path: string) =>
    path === "/merchants/offers" ? data.offers : [],
  naira: (value: number) => String(value),
}));
vi.mock("../../app/hooks", () => ({
  useAppSelector: (
    select: (state: { auth: { accessToken: null } }) => unknown,
  ) => select({ auth: { accessToken: null } }),
}));
const now = Date.parse("2026-11-06T12:00:00Z");
const offer = (id: string, remaining: number): FeedOffer => ({
  id,
  name: id,
  type: "PRICE_DISCOUNT",
  status: "ACTIVE",
  startsAt: new Date(now - 60000).toISOString(),
  endsAt: new Date(now + remaining).toISOString(),
  products: [],
  mediaUrls: [`/${id}.jpg`],
  vendorProfile: { userId: "merchant", storeName: "Store" },
});
let host: HTMLDivElement, root: Root;
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(now);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  localStorage.clear();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
async function render(path = "/offers") {
  await act(async () =>
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <OffersHub token="session" />
      </MemoryRouter>,
    ),
  );
}
it("excludes expired offers even when an expired offer is linked directly", async () => {
  data.offers = [offer("expired", -1000), offer("active", 120000)];
  await render("/offers?offer=expired");
  const ring = host.querySelector("[data-segments]")!;
  expect(ring.getAttribute("data-segments")).toBe("1");
  expect(ring.querySelector("img")!.src).toContain("/active.jpg");
  expect(ring.closest("button")!.textContent).not.toContain("Ended");
  expect(host.querySelector("dialog")).toBeNull();
});
it("removes an offer as it expires without ending its merchant's remaining offers", async () => {
  data.offers = [offer("short", 60000), offer("long", 180000)];
  await render();
  expect(
    host.querySelector("[data-segments]")!.getAttribute("data-segments"),
  ).toBe("2");
  await act(() => vi.advanceTimersByTime(61000));
  const ring = host.querySelector("[data-segments]")!;
  expect(ring.getAttribute("data-segments")).toBe("1");
  expect(ring.closest("button")!.textContent).not.toContain("Ended");
  await act(() => vi.advanceTimersByTime(120000));
  expect(host.querySelector("[data-segments]")).toBeNull();
});
