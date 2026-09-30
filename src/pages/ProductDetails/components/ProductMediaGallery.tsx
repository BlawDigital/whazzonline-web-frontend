import { useState } from "react";

import type { Product } from "../../../types/vendor";
import { MediaImage } from "../../../shared/media/MediaImage";

export function ProductMediaGallery({ product }: { product: Product }) {
  const gallery = (
    product.imageUris?.length ? product.imageUris : [product.image]
  ).map((src, index) => ({
    id: `${product.id}-${index}`,
    src,
  }));
  const [selectedImage, setSelectedImage] = useState(gallery[0].id);
  const activeImage =
    gallery.find((image) => image.id === selectedImage) ?? gallery[0];

  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-2xl bg-[#f7f7f7] p-5 sm:p-10">
        <MediaImage
          alt={product.name}
          kind="product"
          className="h-full w-full object-contain"
          src={activeImage.src}
        />
      </div>
      <div className="mt-4 grid grid-cols-4 gap-3 sm:gap-4">
        {gallery.map((image) => {
          const isActive = image.id === selectedImage;
          return (
            <button
              aria-label={`View ${product.name} image ${gallery.indexOf(image) + 1}`}
              className={`aspect-[1.15/1] overflow-hidden rounded-xl border bg-[#f7f7f7] p-2 transition ${isActive ? "border-[#27AE60] ring-1 ring-[#27AE60]" : "border-transparent hover:border-gray-300"}`}
              key={image.id}
              onClick={() => setSelectedImage(image.id)}
              type="button"
            >
              <MediaImage
                alt=""
                kind="product"
                className="h-full w-full object-contain"
                src={image.src}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
