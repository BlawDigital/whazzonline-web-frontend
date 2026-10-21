import type { ProductVariant } from "./productOptions";
import { describe, expect, it } from "vitest";
import {
  cartProductKey,
  chooseVariant,
  colorSwatch,
  normalizeOptionName,
  optionGroups,
  removeVariantImage,
  selectionKey,
  variantValues,
} from "./productOptions";

const variants: ProductVariant[] = [
  {
    color: "Rose gold",
    size: "6.7 inches",
    options: { storage: "256 GB", "ADD ONS": "Charger" },
    quantity: 2,
    imageIndexes: [1, 2],
  },
  {
    color: "Lilac",
    size: "6.7 inches",
    options: { Storage: "256 GB", "Add-on": "Charger" },
    quantity: 1,
    imageIndexes: [2],
  },
  {
    color: "Lilac",
    size: "7 inches",
    options: { Storage: "512 GB", "Add-on": "Case" },
    quantity: 0,
    imageIndexes: [],
  },
];
describe("product options across seller and checkout", () => {
  it("normalizes aliases while preserving arbitrary specification names", () => {
    expect(["colors", "COLOUR", "Colors"].map(normalizeOptionName)).toEqual([
      "Color",
      "Color",
      "Color",
    ]);
    expect(normalizeOptionName("SCREEN_SIZE")).toBe("Screen size");
    expect(normalizeOptionName("future_feature")).toBe("Future Feature");
    expect(variantValues(variants[0])).toEqual({
      Color: "Rose gold",
      Size: "6.7 inches",
      Storage: "256 GB",
      "Add-on": "Charger",
    });
  });
  it("selects real combinations, preserves compatible choices, and exposes custom groups", () => {
    expect(chooseVariant(variants, 0, "Color", "lilac")).toBe(1);
    expect(chooseVariant(variants, 1, "Storage", "512 GB")).toBe(2);
    expect(
      variants[chooseVariant(variants, 0, "Color", "Lilac")].imageIndexes,
    ).toEqual([2]);
    expect(optionGroups(variants)).toMatchObject({
      Size: ["6.7 inches", "7 inches"],
      Storage: ["256 GB", "512 GB"],
      "Add-on": ["Charger", "Case"],
    });
  });
  it("keeps cart combinations distinct and canonicalizes selection identity", () => {
    expect(selectionKey({ colours: " ROSE GOLD ", size: "6.7 inches" })).toBe(
      selectionKey({ Size: "6.7 inches", Color: "Rose gold" }),
    );
    expect(
      cartProductKey({
        id: "phone",
        selectedVariants: variantValues(variants[0]),
      }),
    ).not.toBe(
      cartProductKey({
        id: "phone",
        selectedVariants: variantValues(variants[1]),
      }),
    );
    expect(cartProductKey({ id: "plain" })).toBe("plain");
  });
  it("repairs image links when an earlier gallery image is removed", () => {
    expect(removeVariantImage(variants, 1).map((v) => v.imageIndexes)).toEqual([
      [1],
      [1],
      [],
    ]);
  });
  it("renders non-CSS color names and exact merchant colors without blank swatches", () => {
    expect(colorSwatch("Rose Gold")).toBe("#b76e79");
    expect(colorSwatch("LILAC")).toBe("#c8a2c8");
    expect(colorSwatch("Custom finish", "#123abc")).toBe("#123abc");
    expect(colorSwatch("Unknown finish")).toContain("gradient");
    expect(colorSwatch("Multicolour")).toContain("gradient");
  });
});
