import type { Product } from "../../../types/vendor";

export function ProductDescription({ product }: { product: Product }) {
  const legacyDetails = [
    {
      label: "Specification",
      value: product.specification,
    },
    {
      label: "Style",
      value: product.style,
    },
    {
      label: "Pattern",
      value: product.pattern,
    },
  ];
  const details = product.specifications
    ? Object.entries(product.specifications).map(([label, value]) => ({
        label,
        value,
      }))
    : legacyDetails.filter((detail) => detail.value);

  return (
    <section className="mt-12 max-w-2xl sm:mt-16">
      <h2 className="text-[18px] font-semibold text-[#1C1C1C] sm:text-[20px]">
        Product Description
      </h2>
      <p className="mt-3 text-xs leading-6 text-gray-600 sm:text-sm sm:leading-7">
        {product.description || "No product description has been provided."}
      </p>
      <dl className="mt-8 grid gap-7 sm:grid-cols-1 lg:grid-cols-2">
        {details.map((detail) => (
          <div key={detail.label}>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#9CA3AF]">
              {detail.label}
            </dt>
            <dd className="mt-2 text-xs leading-6 text-gray-600 sm:text-[16px]">
              {detail.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
