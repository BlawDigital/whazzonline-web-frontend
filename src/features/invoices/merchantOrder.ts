import type { InvoiceProduct } from "./merchantOrderApi";
export type InvoiceSelection = Record<
  string,
  { quantity: number; variant?: number }
>;
export function variantOptions(product: InvoiceProduct) {
  if (!Array.isArray(product.variants)) return [];
  return product.variants
    .filter((variant) => variant && typeof variant.quantity === "number")
    .map((variant) => {
      const values: Record<string, string> = {
        ...(variant.color ? { Color: variant.color } : {}),
        ...(variant.size ? { Size: variant.size } : {}),
        ...(variant.type ? { Option: variant.type } : {}),
        ...variant.options,
      };
      return {
        values,
        quantity: variant.quantity as number,
        label: Object.values(values).join(" · "),
      };
    });
}
export function invoiceSelection(
  products: InvoiceProduct[],
  selection: InvoiceSelection,
) {
  return products
    .filter((product) => selection[product.id])
    .map((product) => {
      const choice = selection[product.id],
        options = variantOptions(product),
        variant =
          choice.variant === undefined ? undefined : options[choice.variant];
      return {
        productId: product.id,
        quantity: choice.quantity,
        selectedVariants: variant?.values ?? {},
        available: Math.min(
          product.quantity,
          variant?.quantity ?? product.quantity,
        ),
        requiresVariant: options.length > 0,
        name: product.name,
        unitPrice: product.unitPrice,
      };
    });
}
