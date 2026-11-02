import { describe, expect, it } from "vitest";
import { profileMenuPosition } from "./profileMenuPosition";
describe("merchant storefront menu placement", () => {
  it("keeps a menu opened from the left of a phone banner inside the screen", () => {
    const position = profileMenuPosition(
      { left: 16, right: 58, top: 420, bottom: 462 },
      { width: 390, height: 844 },
    );
    expect(position.left).toBe(16);
    expect(position.left + position.width).toBeLessThanOrEqual(374);
  });
  it("opens upward near the bottom and fits a short viewport", () => {
    const position = profileMenuPosition(
      { left: 260, right: 302, top: 270, bottom: 312 },
      { width: 320, height: 350 },
    );
    expect(position.top).toBeGreaterThanOrEqual(16);
    expect(position.top + position.maxHeight).toBeLessThanOrEqual(262);
    expect(position.left + position.width).toBeLessThanOrEqual(304);
  });
  it("keeps zoomed visual viewports within their visible bounds", () => {
    const position = profileMenuPosition(
      { left: 30, right: 72, top: 270, bottom: 312 },
      { width: 220, height: 300, left: 20, top: 100 },
    );
    expect(position.width).toBe(188);
    expect(position.left).toBe(36);
    expect(position.top).toBeGreaterThanOrEqual(116);
    expect(position.top + position.maxHeight).toBeLessThanOrEqual(384);
  });
});
