// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LegalNotice } from "./LegalNotice";

let host: HTMLDivElement, root: Root;
beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(() => root.render(<LegalNotice />));
});
afterEach(async () => {
  await act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});
it.each([
  ["Terms of Use", 1],
  ["Privacy Policy", 3],
] as const)(
  "opens %s with complete tables and restores the page on close",
  async (label, tables) => {
    const trigger = Array.from(host.querySelectorAll("button")).find(
      (button) => button.textContent === label,
    )!;
    trigger.focus();
    await act(() => trigger.click());
    const dialog = host.querySelector("dialog")!;
    expect(dialog.hasAttribute("open")).toBe(true);
    expect(dialog.querySelector("h2")?.textContent).toBe(label);
    expect(dialog.querySelectorAll("table")).toHaveLength(tables);
    expect(dialog.textContent).toContain("Last updated: 24th October 2026");
    expect(document.body.style.overflow).toBe("hidden");
    await act(() => dialog.querySelector("button")!.click());
    expect(host.querySelector("dialog")).toBeNull();
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(trigger);
  },
);
it("dismisses on Escape without navigating away", async () => {
  await act(() => host.querySelector("button")!.click());
  await act(() =>
    host
      .querySelector("dialog")!
      .dispatchEvent(new Event("cancel", { cancelable: true })),
  );
  expect(host.querySelector("dialog")).toBeNull();
});
