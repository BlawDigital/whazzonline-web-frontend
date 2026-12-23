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
  assetUrl: (value?: string) => value,
}));
vi.mock("../../context/CartContext", () => ({
  useCart: () => ({ addCartItems: vi.fn() }),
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
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
async function click(selector: string) {
  const button = host.querySelector<HTMLButtonElement>(selector)!;
  expect(button).not.toBeNull();
  await act(() => button.click());
}
it("shops the displayed offer after moving between a merchant's offers", async () => {
  data.offers = [offer("first", 120000), offer("second", 120000)];
  for (const item of data.offers)
    item.products = [
      {
        product: {
          id: `${item.id}-product`,
          name: `${item.id} product`,
          unitPrice: 1000,
          quantity: 10,
          status: "ACTIVE",
          category: "Fashion",
          imageUrls: [`/${item.id}-product.jpg`],
        },
      },
    ];
  await render();
  await click("[data-segments] button, button:has([data-segments])");
  await click('[aria-label="Next story"]');
  expect(
    host.querySelector(".whazz-story-media")?.getAttribute("src"),
  ).toContain("second.jpg");
  await click(".whazz-story-shop");
  expect(host.querySelector("h2")?.textContent).toBe("second");
  expect(host.querySelector("h3")?.textContent).toBe("second product");
  expect(
    host.querySelector('a[href$="/products/second-product"]'),
  ).not.toBeNull();
  await click('[aria-label="Previous offer"]');
  expect(host.querySelector("h3")?.textContent).toBe("first product");
  await click('[aria-label="Next offer"]');
  expect(host.querySelector("h3")?.textContent).toBe("second product");
});
it("opens the exact linked offer even when another offer from that merchant is unseen", async () => {
  data.offers = [offer("first", 120000), offer("second", 120000)];
  await render("/offers?offer=second");
  expect(
    host.querySelector(".whazz-story-media")?.getAttribute("src"),
  ).toContain("second.jpg");
});
it("does not replace the shopped offer with another when it expires", async () => {
  data.offers = [offer("short", 60000), offer("long", 180000)];
  data.offers[0].products = [
    {
      product: {
        id: "short-product",
        name: "Short product",
        unitPrice: 1000,
        quantity: 10,
        status: "ACTIVE",
        category: "Fashion",
        imageUrls: ["/short-product.jpg"],
      },
    },
  ];
  await render("/offers?offer=short");
  await click(".whazz-story-shop");
  await act(() => vi.advanceTimersByTime(61000));
  expect(host.querySelector("h2")?.textContent).toBe("short");
  expect(host.querySelector("h3")?.textContent).toBe("Short product");
  expect(host.textContent).toContain("Offer ended");
  const addToCart = Array.from(host.querySelectorAll("button")).find(
    (button) => button.textContent === "Add to cart",
  );
  expect(addToCart?.disabled).toBe(true);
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
