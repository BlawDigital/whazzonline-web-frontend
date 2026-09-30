import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

import type { Product } from "../../../types/vendor";
import { MediaImage } from "../../../shared/media/MediaImage";

type RecommendedProductsProps = {
  onSelect: (product: Product) => void;
  products: Product[];
};

const formatPrice = (price: number) => `₦${price.toLocaleString("en-NG")}`;

export function RecommendedProducts({
  onSelect,
  products,
}: RecommendedProductsProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const scroll = (direction: number) =>
    scroller.current?.scrollBy({ behavior: "smooth", left: direction * 420 });

  return (
    <section className="mt-20 sm:mt-28">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-[18px] font-semibold text-[#1C1C1C] sm:text-[24px]">
          Recommended for You
        </h2>
        <div className="flex gap-2">
          <button
            aria-label="Previous products"
            className="grid h-10 w-10 place-items-center rounded-full border border-gray-300 text-gray-700 transition hover:bg-gray-50"
            onClick={() => scroll(-1)}
            type="button"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            aria-label="Next products"
            className="grid h-10 w-10 place-items-center rounded-full border border-gray-300 text-gray-700 transition hover:bg-gray-50"
            onClick={() => scroll(1)}
            type="button"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
      <div
        className="mt-7 flex snap-x gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        ref={scroller}
      >
        {products.map((product) => (
          <button
            className="group w-[46%] min-w-[150px] max-w-[210px] snap-start text-left sm:min-w-[180px]"
            key={product.id}
            onClick={() => onSelect(product)}
            type="button"
          >
            <div className="aspect-square overflow-hidden rounded-xl bg-[#f7f7f7] p-3">
              <MediaImage
                alt={product.name}
                kind="product"
                className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
                loading="lazy"
                src={product.image}
              />
            </div>
            <p className="mt-3 text-[16px] font-semibold text-[#1C1C1C] sm:text-[20px]">
              {formatPrice(product.price)}
            </p>
            <h3 className="mt-1 line-clamp-2 text-[14px] leading-4 text-[#444444] sm:text-[16px]">
              {product.name}
            </h3>
          </button>
        ))}
      </div>
    </section>
  );
}
