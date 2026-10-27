import { describe, expect, it } from "vitest";
import { invoiceSelection } from "./merchantOrder";
describe("merchant invoice product selection", () => {
  it("keeps the chosen option and its stock independently from overall stock", () => {
    const products = [
      {
        id: "bag",
        name: "Bag",
        category: "Bags",
        imageUrls: [],
        quantity: 10,
        unitPrice: 5000,
        variants: [
          { color: "Brown", options: { Size: "6.7 inches" }, quantity: 2 },
        ],
      },
    ];
    expect(
      invoiceSelection(products, { bag: { quantity: 2, variant: 0 } })[0],
    ).toMatchObject({
      quantity: 2,
      available: 2,
      selectedVariants: { Color: "Brown", Size: "6.7 inches" },
    });
    expect(
      invoiceSelection(products, { bag: { quantity: 1 } })[0],
    ).toMatchObject({ requiresVariant: true, selectedVariants: {} });
    expect(invoiceSelection(products, {})).toEqual([]);
  });
});
