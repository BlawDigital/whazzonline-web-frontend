import { describe, expect, it } from "vitest";
import type { Product } from "../../types/vendor";
import {
  activeFilterCount,
  emptyFilters,
  facetCounts,
  filterProducts,
} from "./productFilters";

const item = (id: string, price: number, extra: Partial<Product> = {}) =>
  ({ id, price, name: id, ...extra }) as Product;

const products = [
  item("a", 1000, { brand: "Apple", condition: "NEW" }),
  item("b", 5000, { brand: "Apple", condition: "USED" }),
  item("c", 9000, { brand: "Samsung", condition: "USED" }),
  item("d", 20000),
];

describe("product filters", () => {
  it("filters by price range, brand and condition together", () => {
    expect(
      filterProducts(products, { ...emptyFilters, minPrice: "2000" }).map(
        (p) => p.id,
      ),
    ).toEqual(["b", "c", "d"]);
    expect(
      filterProducts(products, {
        ...emptyFilters,
        maxPrice: "9000",
        brands: ["Apple"],
        conditions: ["USED"],
      }).map((p) => p.id),
    ).toEqual(["b"]);
  });

  it("ignores blank or invalid price inputs", () => {
    expect(
      filterProducts(products, {
        ...emptyFilters,
        minPrice: " ",
        maxPrice: "x",
      }),
    ).toHaveLength(4);
  });

  it("counts options against the other active filters", () => {
    const facets = facetCounts(products, {
      ...emptyFilters,
      conditions: ["USED"],
    });
    expect(facets.brands).toEqual([
      ["Apple", 1],
      ["Samsung", 1],
    ]);
    expect(facets.conditions).toEqual([
      ["NEW", 1],
      ["USED", 2],
    ]);
  });

  it("keeps a selected option listed at zero and counts active filters", () => {
    const filters = { ...emptyFilters, brands: ["Sony"], minPrice: "1" };
    expect(facetCounts(products, filters).brands).toContainEqual(["Sony", 0]);
    expect(activeFilterCount(filters)).toBe(2);
    expect(activeFilterCount(emptyFilters)).toBe(0);
  });
});
