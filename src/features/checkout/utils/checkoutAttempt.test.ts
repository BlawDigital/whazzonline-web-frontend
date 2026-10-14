import { beforeEach, afterEach, expect, it, vi } from "vitest";
import {
  getCheckoutAttempt,
  saveCheckoutAttempt,
  clearCheckoutAttempt,
} from "./checkoutAttempt";
let storage: Map<string, string>;
beforeEach(() => {
  storage = new Map();
  vi.stubGlobal("sessionStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
  clearCheckoutAttempt();
});
afterEach(() => vi.unstubAllGlobals());
it("retains the exact checkout request across a lost response and a module reload", async () => {
  const first = getCheckoutAttempt("buyer:one:cart:two:address:A");
  saveCheckoutAttempt({
    ...first,
    selection: [{ cartItemId: "reserved-cart-row", quantity: 2 }],
  });
  vi.resetModules();
  const reloaded = await import("./checkoutAttempt");
  expect(reloaded.getCheckoutAttempt(first.signature)).toEqual({
    ...first,
    selection: [{ cartItemId: "reserved-cart-row", quantity: 2 }],
  });
});
it("uses a new request when the buyer or requested goods change", () => {
  const first = getCheckoutAttempt("buyer:one:product:A");
  const changed = getCheckoutAttempt("buyer:two:product:A");
  expect(changed.key).not.toBe(first.key);
  expect(changed.token).not.toBe(first.token);
  clearCheckoutAttempt();
  expect(getCheckoutAttempt(changed.signature).key).not.toBe(changed.key);
});
it("keeps retrying the same request when browser storage is unavailable", () => {
  vi.stubGlobal("sessionStorage", {
    getItem: () => {
      throw new Error("unavailable");
    },
    setItem: () => {
      throw new Error("unavailable");
    },
    removeItem: () => {
      throw new Error("unavailable");
    },
  });
  const first = getCheckoutAttempt("guest:cart");
  expect(getCheckoutAttempt("guest:cart")).toEqual(first);
  expect(first.token).toMatch(/^[a-f0-9]{64}$/);
});
