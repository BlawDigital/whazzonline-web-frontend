import { describe, expect, it } from "vitest";
import {
  productFormData,
  validateProduct,
  type ProductDraft,
} from "./productDraft";

const valid = (): ProductDraft => ({
  name: "Leather watch",
  brand: "",
  condition: "",
  mainCategory: "Fashion & Accessories",
  subCategory1: "Jewellery",
  subCategory2: "Watches",
  description: "A leather wristwatch",
  price: "134000",
  quantity: 3,
  specifications: [{ name: "Style", value: "Classic" }],
  variants: [{ color: "White", size: "XL", type: "XL – White", quantity: 3 }],
  images: [new File(["image"], "watch.png", { type: "image/png" })],
});

describe("seller publishing contract", () => {
  it("sends the backend multipart keys and preserves variant stock and specifications", () => {
    const draft = valid();
    expect(validateProduct(draft)).toBeNull();

    const form = productFormData(draft);
    expect(form.get("category")).toBe("Watches");
    expect(JSON.parse(String(form.get("variants")))).toEqual(draft.variants);
    expect(JSON.parse(String(form.get("specifications")))).toEqual({
      Style: "Classic",
    });
    expect(form.getAll("images")).toHaveLength(1);
  });

  it("does not silently overwrite duplicate specifications", () => {
    const draft = valid();
    draft.specifications.push({ name: "style", value: "Modern" });
    expect(validateProduct(draft)).toMatch(/unique/);
  });

  it("rejects variant over-allocation and unsupported uploads", () => {
    const draft = valid();
    draft.variants[0].quantity = 4;
    expect(validateProduct(draft)).toMatch(/exceed/);

    draft.variants[0].quantity = 3;
    draft.images = [new File(["svg"], "watch.svg", { type: "image/svg+xml" })];
    expect(validateProduct(draft)).toMatch(/PNG/);
  });

  it("supports optional options, custom choices and photo mapping", () => {
    const draft = valid();
    draft.variants = [];
    expect(validateProduct(draft)).toBeNull();

    draft.variants = [
      {
        options: { Storage: "256 GB", "Add-on": "With charger" },
        imageIndexes: [0],
        quantity: 3,
        colorHex: "#b76e79",
      },
    ];
    expect(validateProduct(draft)).toBeNull();
    expect(
      JSON.parse(String(productFormData(draft).get("variants")))[0]
        .imageIndexes,
    ).toEqual([0]);

    draft.variants[0].imageIndexes = [1];
    expect(validateProduct(draft)).toMatch(/missing image/);
  });

  it("detects alias duplicates before publishing", () => {
    const draft = valid();
    draft.specifications = [
      { name: "colors", value: "Gold" },
      { name: "COLOUR", value: "Pink" },
    ];
    expect(validateProduct(draft)).toMatch(/unique/);
  });
});
