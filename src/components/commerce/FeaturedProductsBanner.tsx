import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MediaImage } from "../../shared/media/MediaImage";
import type { Product } from "../../types/vendor";
export function FeaturedProductsBanner({ products }: { products: Product[] }) {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (
      products.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setInterval(
      () => setIndex((value) => (value + 1) % products.length),
      6000,
    );
    return () => window.clearInterval(timer);
  }, [products.length]);
  const featured = products[index % products.length];
  if (!featured) return null;
  return (
    <section
      aria-label="Featured products"
      className="relative mt-7 h-64 overflow-hidden rounded-[28px] bg-[#090506] text-white sm:h-80 lg:h-[365px]"
    >
      {featured ? (
        <>
          <div className="relative z-10 flex h-full max-w-[60%] flex-col justify-center px-6 sm:px-12 lg:px-16">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-green-400">
              Featured on Whazzonline
            </p>
            <h2 className="line-clamp-2 text-[20px] font-semibold leading-tight sm:text-[26px] lg:text-[32px]">
              {featured.name}
            </h2>
            <p className="mt-3 hidden text-sm text-gray-300 sm:block">
              Explore this product from a Whazzonline vendor
            </p>
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/marketplace/product/${featured.vendorId}/${featured.id}`,
                )
              }
              className="mt-6 w-fit rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-gray-200"
            >
              Shop now
            </button>
          </div>
          <MediaImage
            src={featured.image}
            kind="product"
            alt=""
            className="absolute right-0 top-0 h-full w-[57%] object-cover opacity-75 [mask-image:linear-gradient(to_right,transparent,black_40%)]"
          />
          {products.length > 1 && (
            <div className="absolute bottom-4 right-5 z-20 flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous featured product"
                onClick={() =>
                  setIndex((index - 1 + products.length) % products.length)
                }
                className="rounded-full bg-white/20 p-2 hover:bg-white/35"
              >
                <ChevronLeft size={17} />
              </button>
              <span className="text-xs">
                {index + 1} of {products.length}
              </span>
              <button
                type="button"
                aria-label="Next featured product"
                onClick={() => setIndex((index + 1) % products.length)}
                className="rounded-full bg-white/20 p-2 hover:bg-white/35"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex h-full items-center justify-center px-6 text-center text-sm text-gray-300"></div>
      )}
    </section>
  );
}
