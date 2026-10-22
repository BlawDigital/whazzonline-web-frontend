import type { Product } from "../../../types/vendor";
import { MediaImage } from "../../../shared/media/MediaImage";

export function ProductMediaGallery({
  product,
  selectedImage,
  onSelect,
}: {
  product: Product;
  selectedImage: number;
  onSelect: (index: number) => void;
}) {
  const gallery = (
    product.imageUris?.length ? product.imageUris : [product.image]
  ).map((src, index) => ({
    id: `${product.id}-${index}`,
    src,
  }));
  const activeImage = gallery[selectedImage] ?? gallery[0];

  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-2xl bg-[#f7f7f7]">
        <MediaImage
          alt={product.name}
          kind="product"
          className="h-full w-full object-cover"
          src={activeImage.src}
        />
      </div>
      <div className="mt-4 grid grid-cols-4 gap-3 sm:gap-4">
        {gallery.map((image) => {
          const isActive = gallery.indexOf(image) === selectedImage;
          return (
            <button
              aria-label={`View ${product.name} image ${gallery.indexOf(image) + 1}`}
              className={`aspect-square overflow-hidden rounded-xl border bg-[#f7f7f7] transition ${isActive ? "border-[#27AE60] ring-1 ring-[#27AE60]" : "border-transparent hover:border-gray-300"}`}
              key={image.id}
              aria-pressed={isActive}
              onClick={() => onSelect(gallery.indexOf(image))}
              type="button"
            >
              <MediaImage
                alt=""
                kind="product"
                className="h-full w-full object-cover"
                src={image.src}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
