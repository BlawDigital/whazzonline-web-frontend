import { expect, it } from "vitest";
import { statusRingBackground } from "./StatusRing";
it("uses a full ring for one offer and one arc per offer thereafter", () => {
  expect(statusRingBackground(1)).toBe("#22b162");
  expect(statusRingBackground(3).match(/transparent/g)).toHaveLength(3);
  expect(statusRingBackground(12).match(/transparent/g)).toHaveLength(12);
});
