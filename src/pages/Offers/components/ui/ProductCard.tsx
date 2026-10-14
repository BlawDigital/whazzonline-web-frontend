import type { Product } from '../../types/marketplace';

interface Props {
  product: Product;
  selected: boolean;
  onToggle: (id: string) => void;
}

export function ProductCard({ product, selected, onToggle }: Props) {
  return (
    <button
      type="button"
      onClick={() => onToggle(product.id)}
      aria-pressed={selected}
      className={`relative flex h-107.25 w-91 shrink-0 flex-col items-start gap-5 rounded-2.5 bg-white p-4 text-left shadow-[0px_4px_8px_rgba(0,0,0,0.15)] transition-all ${
        selected
          ? 'border border-[#27AE60]'
          : 'border border-transparent hover:border-[#EAEAEA]'
      }`}
    >
      {/* Frame 2147227723 — image tile */}
      <div className="relative h-73 w-83 overflow-hidden rounded-[5px] border-[2.44px] border-[#F4F4F4] bg-[#F8F8F8]">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="absolute left-1/2 top-1/2 h-53 w-61.25 -translate-x-1/2 -translate-y-1/2 object-contain"
          />
        ) : (
          <div className="absolute left-1/2 top-1/2 h-53 w-61.25 -translate-x-1/2 -translate-y-1/2 rounded bg-[linear-gradient(135deg,#e8e8e8_0%,#d4d4d4_100%)]" />
        )}

        {/* Selected indicator */}
        {selected && (
          <span className="absolute left-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[rgba(39,174,96,0.3)]">
            <span className="block h-3 w-3 rounded-full bg-[#27AE60]" />
          </span>
        )}
      </div>

      {/* Frame 2147227758 — name + price */}
      <div className="flex w-full flex-col items-start">
        <span className="w-full truncate font-body text-xl font-semibold leading-6 text-[#1C1C1C]">
          {product.name}
        </span>
        <span className="w-full font-body text-xl leading-[30px] text-[#444444]">
          ₦{product.price.toLocaleString()}
        </span>
      </div>
    </button>
  );
}