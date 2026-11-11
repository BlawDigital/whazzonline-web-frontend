// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { OfferStory } from "./OfferShared";
import type { Offer } from "./offerModels";
import { useStatusViews } from "../../shared/media/statusViews";
vi.mock("../../app/hooks", () => ({
  useAppSelector: (
    select: (state: { auth: { accessToken: null } }) => unknown,
  ) => select({ auth: { accessToken: null } }),
}));
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});
const offer = (id: string, mediaUrls: string[]): Offer => ({
  id,
  mediaUrls,
  type: "PRICE_DISCOUNT",
  status: "ACTIVE",
  startsAt: new Date().toISOString(),
  endsAt: new Date(Date.now() + 86400000).toISOString(),
  products: [],
  vendorProfile: { userId: "merchant", storeName: "Store" },
});
function MarkOne() {
  const { markViewed } = useStatusViews("offer");
  return <button onClick={() => markViewed("a:0")}>View first offer</button>;
}
it("uses the last media thumbnail and updates individual offer segments", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const offers = [
    offer("a", ["/first.jpg"]),
    offer("b", ["/second.jpg", "/last.jpg"]),
  ];
  await act(() =>
    root.render(
      <>
        <OfferStory
          offer={offers[0]}
          offers={offers}
          now={Date.now()}
          onClick={() => {}}
        />
        <MarkOne />
      </>,
    ),
  );
  expect(host.querySelector("img")!.src).toContain("/last.jpg");
  expect(host.querySelectorAll("[data-segments] circle")).toHaveLength(3);
  await act(() =>
    host.querySelectorAll<HTMLButtonElement>("button")[1].click(),
  );
  expect(
    [...host.querySelectorAll("[data-segments] circle")].map((circle) =>
      circle.getAttribute("stroke"),
    ),
  ).toEqual(["#9ca3af", "#22b162", "#22b162"]);
  await act(() =>
    root.render(
      <OfferStory
        offer={offers[0]}
        offers={[offers[0], offer("b", ["/last.mp4"])]}
        now={Date.now()}
        onClick={() => {}}
      />,
    ),
  );
  const video = host.querySelector("video")!;
  Object.defineProperty(video, "duration", { value: 10 });
  await act(() => video.dispatchEvent(new Event("loadedmetadata")));
  expect(video.currentTime).toBeCloseTo(9.9);
  await act(() => root.unmount());
  host.remove();
});
