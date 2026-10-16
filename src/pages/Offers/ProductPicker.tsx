'use client';

import { useMemo, useState } from 'react';
import type { Product } from './types/marketplace';
import { products as defaultProducts } from './data/products';
import { StepLayout } from './components/ui/StepLayout';
import { StepHeader } from './components/ui/StepHeader';
import { PrimaryButton } from './components/ui/PrimaryButton';
import { SelectedDot } from './components/ui/SelectableDot'
import { SelectableCard } from './components/ui/SelectableCard';
import { FilterIcon, SearchIcon } from './components/icons';

/* ─── Types ─── */
interface Props {
  products?: Product[];
  initialSelected?: string[];
  onContinue?: (ids: string[]) => void;
  onBack?: () => void;
  continueLabel?: string;
}

export function ProductPicker({
  products = defaultProducts,
  initialSelected = [],
  onContinue,
  onBack,
  continueLabel = 'Next',
}: Props) {
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(initialSelected),
  );
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? products.filter((p) => p.name.toLowerCase().includes(q))
      : products;
  }, [products, query]);

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const allSelected =
    visible.length > 0 && visible.every((p) => selected.has(p.id));

  const toggleAll = () => {
    setSelected((prev) => {
      if (visible.every((p) => prev.has(p.id))) {
        const next = new Set(prev);
        visible.forEach((p) => next.delete(p.id));
        return next;
      }
      return new Set([...prev, ...visible.map((p) => p.id)]);
    });
  };

  return (
    <StepLayout maxWidth="lg">
      <StepHeader
        title="Add products to your offer"
        subtitle="Which products are in this offer?"
      />

      {/* ── Toolbar ── */}
      <div className="flex w-full items-center justify-between gap-4">
        {/* Left: search + filter */}
        <div className="flex items-center gap-5">
          <label
            htmlFor="product-search"
            className="flex h-12 w-112.5 max-w-full items-center gap-5 rounded-[30px] border border-[#EAEAEA] bg-[#FAFAFA] py-3 pl-4 pr-6 transition-colors focus-within:border-[#27AE60] focus-within:ring-1 focus-within:ring-[#27AE60]/20"
          >
            <SearchIcon size={16} aria-hidden="true" />
            <input
              id="product-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              className="w-full bg-transparent font-body text-[15px] leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#9CA3AF]"
            />
          </label>

          <button
            type="button"
            className="flex h-12 w-22.75 shrink-0 items-center justify-center gap-2 rounded-2.5 bg-[#F4F4F4] px-2 font-body text-sm leading-5.5 text-[#4A5565] transition-colors hover:bg-[#EAEAEA]"
          >
            <FilterIcon size={24} aria-hidden="true" />
            <span>Filter</span>
          </button>
        </div>

        {/* Right: counter + select all */}
        <div className="flex shrink-0 items-center gap-6">
          <span className="whitespace-nowrap font-body text-base leading-5.5 text-[#4A5565]">
            {selected.size}/{products.length}
          </span>

          <button
            type="button"
            onClick={toggleAll}
            className="flex items-center gap-3 whitespace-nowrap font-body text-base leading-5.5 text-[#4A5565]"
          >
            <span
              className={`flex h-5.5 w-5.5 items-center justify-center rounded-[3px] border transition-colors ${
                allSelected
                  ? 'border-[#27AE60] bg-[#27AE60]'
                  : 'border-[rgba(74,85,101,0.5)] bg-white'
              }`}
            >
              {allSelected && (
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  className="h-3 w-3"
                  aria-hidden="true"
                >
                  <path
                    d="m2.5 6.5 2.5 2.5L9.5 3.5"
                    stroke="#fff"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </span>
            Select All
          </button>
        </div>
      </div>

      {/* ── Product grid ── */}
      <div className="grid w-full grid-cols-4 gap-6">
        {visible.map((product) => {
          const isSelected = selected.has(product.id);

          return (
            <SelectableCard
              key={product.id}
              selected={isSelected}
              sizeClass="h-107.25 w-full gap-5"
              onClick={() => toggle(product.id)}
              className="shadow-[0px_4px_8px_rgba(0,0,0,0.15)]"
            >
              {/* Image tile — Frame 2147227723 */}
              <div className="relative h-73 w-full overflow-hidden rounded-[5px] border-[2.44046px] border-[#F4F4F4] bg-[#F8F8F8]">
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
                  <SelectedDot
                    size="md"
                    className="absolute left-4 top-4"
                  />
                )}
              </div>

              {/* Name + price */}
              <div className="flex w-full flex-col items-start">
                <span className="w-full truncate font-body text-xl font-semibold leading-6 text-[#1C1C1C]">
                  {product.name}
                </span>
                <span className="w-full font-body text-xl leading-7.5 text-[#444444]">
                  ₦{product.price.toLocaleString()}
                </span>
              </div>
            </SelectableCard>
          );
        })}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-center gap-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex h-14 items-center justify-center rounded-7.5 border border-[#EAEAEA] px-8 font-body text-base leading-6 text-[#1C1C1C] transition-colors hover:bg-[#F4F4F4]"
          >
            Back
          </button>
        )}

        <PrimaryButton
          width="sm"
          onClick={() => onContinue?.(Array.from(selected))}
        >
          {continueLabel}
        </PrimaryButton>
      </div>
    </StepLayout>
  );
}