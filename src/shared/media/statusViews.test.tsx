// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { statusViewKey, useStatusViews } from "./statusViews";
let token: string | null = null;
vi.mock("../../app/hooks", () => ({
  useAppSelector: (
    select: (state: { auth: { accessToken: string | null } }) => unknown,
  ) => select({ auth: { accessToken: token } }),
}));
function Viewer({ kind = "story" }: { kind?: "story" | "offer" }) {
  const { isViewed, markViewed } = useStatusViews(kind);
  return (
    <button onClick={() => markViewed("first")}>
      {isViewed("first") ? "Viewed" : "New"}
    </button>
  );
}
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
  token = null;
});
it("persists views per account, separates offers and restores views after remounting", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const account = (sub: string) =>
    `header.${btoa(JSON.stringify({ sub }))}.signature`;
  const host = document.createElement("div");
  document.body.append(host);
  let root = createRoot(host);
  token = account("buyer-one");
  await act(() => root.render(<Viewer />));
  await act(() => host.querySelector("button")!.click());
  expect(host.textContent).toBe("Viewed");
  await act(() => root.unmount());
  root = createRoot(host);
  await act(() => root.render(<Viewer />));
  expect(host.textContent).toBe("Viewed");
  await act(() => root.render(<Viewer kind="offer" />));
  expect(host.textContent).toBe("New");
  token = account("buyer-two");
  await act(() => root.render(<Viewer />));
  expect(host.textContent).toBe("New");
  expect(statusViewKey(account("buyer-one"))).not.toBe(statusViewKey(token));
  await act(() => root.unmount());
  host.remove();
});
