import { useMemo, useState } from 'react';
import type { Product } from "./types/marketplace"
import { products as defaultProducts } from './data/products';
import { StepLayout } from "./components/ui/StepLayout"
import { StepHeader } from "./components/ui/StepHeadet"
import { PrimaryButton } from './components/ui/PrimaryButton';
import { SelectedDot } from './components/ui/SelectableDot'
import { SelectableCard } from './components/ui/SelectableCard'
import { FilterIcon, SearchIcon } from './components/icons';
import LowStockModal from "./components/ui/LowStockModal"
import OutOfStockModal from "./components/ui/OutOfStock"
import ProgressBar from './components/ui/ProgressBar';

interface Props {
  products?: Product[];
  initialSelected?: string[];
  onContinue?: (ids: string[]) => void;
  onBack?: () => void;
  continueLabel?: string;
}
export function ProductPicker({
  products = defaultProducts,
  initialSelected = ['p2', 'p4'],
  onContinue,
  continueLabel = 'Continue',
}: Props) {
  const [selected, setSelected] = useState(new Set(initialSelected));
  const [query, setQuery] = useState('');
  const [lowStockOpen, setLowStockOpen] = useState(false);
  const [outOfStockOpen, setOutOfStockOpen] = useState(false);
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? products.filter((p) => p.name.toLowerCase().includes(q))
      : products;
  }, [products, query]);

  const addToSelection = (id: string) =>
    setSelected((prev) => new Set(prev).add(id));

  const handleClick = (product: Product) => {
    const stock = product.stock ?? 10;

    // 1. Out of stock → block selection, open red modal
    if (stock === 0) {
      setPendingProduct(product);
      setOutOfStockOpen(true);
      return;
    }

    // 2. Low stock → select + open amber modal
    if (stock <= 2) {
      addToSelection(product.id);
      setPendingProduct(product);
      setLowStockOpen(true);
      return;
    }

    // 3. Normal toggle
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(product.id) ? next.delete(product.id) : next.add(product.id);
      return next;
    });
  };

  return (
    <StepLayout maxWidth="lg">
       <ProgressBar currentStep={2} totalSteps={5} />
      <StepHeader
        title="Select Products"
        subtitle="Which products are in this offer?"
      />

      {/* Toolbar */}
      <div className="flex w-full items-center justify-between">
        <div className="flex items-center gap-5">
          <label className="flex h-12 w-112.5 items-center gap-5 rounded-[30px] border border-[#EAEAEA] bg-[#FAFAFA] py-3 pl-4 pr-6">
            <SearchIcon size={16} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              className="w-full bg-transparent font-body text-[15px] leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#9CA3AF]"
            />
          </label>
          <button
            type="button"
            className="flex h-12 w-22.75 items-center justify-center gap-2 rounded-2.5 bg-[#F4F4F4] px-2 font-body text-sm leading-5.5 text-[#4A5565] transition-colors hover:bg-[#EAEAEA]"
          >
            <FilterIcon size={24} />
            Filter
          </button>
        </div>

        <span className="font-body text-base leading-5.5 text-[#4A5565]">
          {selected.size}/{products.length}
        </span>
      </div>

      {/* Grid */}
      <div className="grid w-full grid-cols-4 gap-6">
        {visible.map((product) => {
          const isSelected = selected.has(product.id);
          return (
      <SelectableCard
  key={product.id}
  selected={isSelected}
  sizeClass="h-107.25 w-full p-4 gap-5"
  onClick={() => handleClick(product)}
  className="shadow-[0px_4px_8px_rgba(0,0,0,0.15)]"
>
  {/* Frame 2147227723 — image tile */}
  <div className="relative h-73 w-full overflow-hidden rounded-[5px] border-[2.44px] border-[#F4F4F4] bg-[#F8F8F8]">
    {product.imageUrl ? (
      <img
        src={product.imageUrl}
        alt={product.name}
        className="absolute left-1/2 top-1/2 h-53 w-61.25 -translate-x-1/2 -translate-y-1/2 object-contain"
      />
    ) : (
      <div className="absolute left-1/2 top-1/2 h-53 w-61.25 -translate-x-1/2 -translate-y-1/2 rounded bg-[linear-gradient(135deg,#e8e8e8_0%,#d4d4d4_100%)]" />
    )}

    {isSelected && (
      <SelectedDot size="md" className="absolute left-4 top-4" />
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
</SelectableCard>
          );
        })}
      </div>

      <PrimaryButton
        width="sm"
        onClick={() => onContinue?.(Array.from(selected))}
      >
        {continueLabel}
      </PrimaryButton>

      {/* ─── Stock modals ─── */}

      <LowStockModal
        isOpen={lowStockOpen}
        onClose={() => {
          setLowStockOpen(false);
          setPendingProduct(null);
        }}
        onConfirm={() => {
          // Product stays selected — just dismiss
          setLowStockOpen(false);
          setPendingProduct(null);
        }}
      />

      <OutOfStockModal
        isOpen={outOfStockOpen}
        onClose={() => {
          setOutOfStockOpen(false);
          setPendingProduct(null);
        }}
        onRestock={() => {
          console.log('Restock:', pendingProduct?.id);
          setOutOfStockOpen(false);
          setPendingProduct(null);
          // → router.push(`/products/${pendingProduct?.id}/restock`)
        }}
        onContinue={() => {
          // User chose to skip this product — it was never selected
          console.log('Skipped:', pendingProduct?.id);
          setOutOfStockOpen(false);
          setPendingProduct(null);
        }}
      />
    </StepLayout>
  );
}