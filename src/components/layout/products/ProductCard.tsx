import type { Product } from "../../../types/vendor";
import { MediaImage } from "../../../shared/media/MediaImage";

interface ProductCardProps {
  product: Product;
  onClick?: () => void;
}

export default function ProductCard({product,onClick,}: ProductCardProps) {
  return (
    <article onClick={onClick} className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="aspect-square overflow-hidden bg-gray-100">
        <MediaImage
          src={product.image}
          kind="product"
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="p-4">
        <p className="text-xs font-medium text-gray-400">
          {product.category}
        </p>

        <h3 className="mt-1 line-clamp-1 text-sm font-semibold text-gray-900">
          {product.name}
        </h3>

        <p className="mt-2 text-base font-bold text-gray-900">
          ₦{product.price.toLocaleString()}
        </p>
      </div>
    </article>
  );
}
