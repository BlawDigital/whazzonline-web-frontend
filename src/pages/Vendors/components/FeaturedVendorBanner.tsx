import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MediaImage } from "../../../shared/media/MediaImage";
import type { Vendor } from "../../../types/vendor";

export function FeaturedVendorBanner({ vendors }: { vendors: Vendor[] }) {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const featured = vendors[index % vendors.length];

  useEffect(() => {
    if (
      vendors.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % vendors.length),
      6000,
    );
    return () => window.clearInterval(timer);
  }, [vendors.length]);

  return (
    <section
      aria-label="Featured vendors"
      className="relative mb-10 h-64 overflow-hidden rounded-[28px] bg-[#090506] text-white sm:h-80 lg:h-[365px]"
    >
      {featured ? (
        <>
          <div className="relative z-10 flex h-full max-w-[62%] flex-col justify-center px-6 sm:px-12 lg:px-16">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-green-400">
              Featured vendor
            </p>
            <h1 className="line-clamp-2 text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              {featured.name}
            </h1>
            <p className="mt-3 hidden line-clamp-2 text-sm text-gray-300 sm:block">
              {featured.description ||
                featured.location ||
                "Explore this vendor on Whazzonline"}
            </p>
            <button
              type="button"
              onClick={() => navigate(`/vendors/${featured.id}`)}
              className="mt-6 w-fit rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-gray-200"
            >
              Visit store
            </button>
          </div>
          <MediaImage
            src={featured.image}
            kind="vendor"
            alt=""
            className="absolute right-0 top-0 h-full w-[57%] object-cover opacity-75 [mask-image:linear-gradient(to_right,transparent,black_40%)]"
          />
          {vendors.length > 1 && (
            <div className="absolute bottom-4 right-5 z-20 flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous featured vendor"
                onClick={() =>
                  setIndex((index - 1 + vendors.length) % vendors.length)
                }
                className="rounded-full bg-white/20 p-2 hover:bg-white/35"
              >
                <ChevronLeft size={17} />
              </button>
              <span className="text-xs">
                {index + 1} / {vendors.length}
              </span>
              <button
                type="button"
                aria-label="Next featured vendor"
                onClick={() => setIndex((index + 1) % vendors.length)}
                className="rounded-full bg-white/20 p-2 hover:bg-white/35"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="grid h-full place-items-center px-6 text-center text-sm text-gray-300">
          Featured vendors.
        </div>
      )}
    </section>
  );
}
