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
  const videoSelected = !!product.videoUrl && selectedImage === gallery.length;

  return (
    <div>
      <div className="aspect-square overflow-hidden rounded-2xl bg-[#f7f7f7]">
        {videoSelected ? (
          <video
            key={product.videoUrl}
            src={product.videoUrl!}
            controls
            muted
            playsInline
            className="h-full w-full object-contain"
          />
        ) : (
          <MediaImage
            alt={product.name}
            kind="product"
            className="h-full w-full object-contain"
            src={activeImage.src}
          />
        )}
      </div>
      <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
        {gallery.map((image) => {
          const isActive = gallery.indexOf(image) === selectedImage;
          return (
            <button
              aria-label={`View ${product.name} image ${gallery.indexOf(image) + 1}`}
              className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-[#f7f7f7] p-1 transition sm:h-20 sm:w-20 ${isActive ? "border-[#27AE60]" : "border-transparent hover:border-gray-300"}`}
              key={image.id}
              aria-pressed={isActive}
              onClick={() => onSelect(gallery.indexOf(image))}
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
        {product.videoUrl && (
          <button
            type="button"
            className={`h-16 w-20 shrink-0 rounded-xl border-2 bg-gray-50 text-sm ${videoSelected ? "border-[#27AE60]" : "border-transparent"}`}
            aria-pressed={videoSelected}
            onClick={() => onSelect(gallery.length)}
          >
            ▶ Video
          </button>
        )}
      </div>
    </div>
  );
}
