// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { store } from "./store/store";
import { logout } from "./store/authSlice";

describe("guest navigation", () => {
  let host: HTMLDivElement, root: Root;
  const requests: string[] = [];
  beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    requests.length = 0;
    localStorage.clear();
    store.dispatch(logout());
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input instanceof Request ? input.url : input);
        requests.push(url);
        const data = url.includes("/referrals/invitations/")
          ? { code: "ABCD2345", name: "Oden Store" }
          : url.includes("/share/scrolls/")
            ? {
                id: "scroll-id",
                caption: "See our new bag collection",
                mediaUrl: "https://media.example.com/scroll.mp4",
                coverUrl: "https://media.example.com/cover.jpg",
                merchant: {
                  userId: "shop",
                  storeName: "Oden Store",
                  logoUrl: null,
                },
                products: [
                  {
                    id: "bag",
                    name: "Office bag",
                    unitPrice: 35000,
                    imageUrls: ["/bag.jpg"],
                  },
                ],
                _count: { likes: 12, comments: 3 },
              }
            : url.includes("marketplace")
              ? {
                  products: [
                    {
                      id: "bag",
                      vendorId: "shop",
                      name: "Office bag",
                      category: "Fashion",
                      imageUri: "/bag.jpg",
                      price: "35000",
                      quantity: 5,
                    },
                  ],
                  vendors: [
                    { id: "shop", name: "Office store", category: "Fashion" },
                  ],
                }
              : url.includes("aisles") || url.includes("/comments")
                ? []
                : { items: [], hasMore: false };
        return new Response(JSON.stringify(data), {
          headers: { "Content-Type": "application/json" },
        });
      }),
    );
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
  afterEach(async () => {
    await act(() => root.unmount());
    host.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  async function open(path: string) {
    window.history.replaceState(null, "", path);
    await act(async () => {
      root.render(
        <Provider store={store}>
          <App />
        </Provider>,
      );
    });
  }
  it.each([
    "/chat",
    "/chat/vendor/shop?productId=bag",
    "/offers",
    "/profile",
    "/checkout/delivery-address",
    "/checkout/payment",
    "/checkout/wallet/order",
    "/checkout/invoices",
  ])("opens login choices before mounting %s", async (path) => {
    await open(path);
    expect(window.location.pathname).toBe("/auth/login");
    expect(host.textContent).toContain("How would you like to sign in?");
    expect(host.textContent).toContain("Please sign in to continue");
    expect(
      window.history.state.usr.from.pathname +
        window.history.state.usr.from.search,
    ).toBe(path);
    expect(requests.every((url) => url.includes("/buyer/marketplace"))).toBe(
      true,
    );
  });
  it("opens the shared Scroll and links its tagged product to the public product page", async () => {
    await open("/scrolls/scroll-id");
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(window.location.pathname).toBe("/scrolls/scroll-id");
    expect(host.querySelector("video")?.getAttribute("src")).toBe(
      "https://media.example.com/scroll.mp4",
    );
    expect(
      host.querySelector('a[href="/vendors/shop/products/bag"]'),
    ).not.toBeNull();
    expect(host.textContent).toContain("12 likes · 3 comments");
    expect(
      requests.some((url) => url.endsWith("/share/scrolls/scroll-id/data")),
    ).toBe(true);
  });
  it.each(["buyer", "seller"] as const)(
    "takes an invited %s directly into signup with their referral",
    async (role) => {
      await open("/ref/ABCD2345");
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });
      const link = host.querySelector<HTMLAnchorElement>(
        `a[href="/auth/register?role=${role}&ref=ABCD2345"]`,
      );
      expect(link).not.toBeNull();
      await act(() => link!.click());
      expect(window.location.pathname).toBe("/auth/register");
      expect(localStorage.getItem("whazz-referral-code")).toBe("ABCD2345");
      expect(store.getState().onboarding.role).toBe(role);
      expect(store.getState().onboarding.step).toBe(4);
      expect(host.textContent).toContain("How would you like to");
    },
  );
  it.each([
    "/vendors",
    "/marketplace",
    "/cart",
    "/vendors/shop",
    "/vendors/shop/products/bag",
  ])("allows public browsing at %s without private requests", async (path) => {
    await open(path);
    expect(window.location.pathname).toBe(path);
    expect(host.textContent).not.toContain("Failed to fetch");
    expect(
      requests.every((url) =>
        /\/buyer\/marketplace|\/products\/bag\/comments(?:\?|$)|\/merchants\/(?:stories|shop\/(?:content|aisles)|products\/bag\/reviews)/.test(
          url,
        ),
      ),
    ).toBe(true);
  });
  it("keeps a guest cart and opens login before requesting checkout prices", async () => {
    localStorage.setItem(
      "whazzonline-cart",
      JSON.stringify([
        {
          product: {
            id: "bag",
            vendorId: "shop",
            name: "Office bag",
            category: "Fashion",
            image: "/bag.jpg",
            price: 35000,
            quantity: 5,
          },
          quantity: 1,
        },
      ]),
    );
    await open("/cart");
    const checkout = [
      ...host.querySelectorAll<HTMLButtonElement>("button"),
    ].find((button) => button.textContent === "Proceed to Checkout");
    expect(checkout).toBeDefined();
    expect(requests.some((url) => url.includes("/invoices/quote"))).toBe(false);
    await act(() => checkout!.click());
    expect(window.location.pathname).toBe("/auth/login");
    expect(window.history.state.usr.from.pathname).toBe(
      "/checkout/delivery-address",
    );
    expect(JSON.parse(localStorage.getItem("whazzonline-cart")!)).toHaveLength(
      1,
    );
  });
  it("opens login when a guest likes a storefront product without sending a like request", async () => {
    await open("/vendors/shop");
    const like = host.querySelector<HTMLButtonElement>(
      '[aria-label="Like product"]',
    );
    expect(like).not.toBeNull();
    await act(() => like!.click());
    expect(window.location.pathname).toBe("/auth/login");
    expect(requests.some((url) => /\/like/.test(url))).toBe(false);
  });
});
