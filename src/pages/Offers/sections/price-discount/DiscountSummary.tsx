'use client';

import { useState } from 'react';
import type {
  DiscountKind,
  DiscountSummaryItem,
} from '../../types/marketplace';
import {
  RadioCheckedIcon,
  RadioUncheckedIcon,
} from '../../components/icons';
import { RadioRow } from '../../components/ui/RadioRow';
import { DiscountSummaryCard } from './DiscountSummaryCard';

interface Props {
  summary?: DiscountSummaryItem;
  initialKind?: DiscountKind;
  onContinue?: (payload: { kind: DiscountKind; value: string }) => void;
  onBack?: () => void;
  continueLabel?: string;
}

const DEFAULT_SUMMARY: DiscountSummaryItem = {
  id: 'sum-1',
  name: 'Linen Shirt',
  category: 'Fashion & Apparel',
  originalPrice: 18500,
  finalPrice: 12950,
  imageUrl: '',
};

export function DiscountSummary({
  summary = DEFAULT_SUMMARY,
  initialKind = 'percentage',
  onContinue,
  onBack,
  continueLabel = 'Continue',
}: Props) {
  const [kind, setKind] = useState<DiscountKind>(initialKind);
  const [value, setValue] = useState('');

  return (
    // Frame 2147228413
    <section className="mx-auto flex w-full max-w-185 flex-col items-center gap-10">
      {/* Frame 2147227971 — header */}
      <div className="flex w-full flex-col items-center gap-4">
        <h2 className="text-center font-body text-xl font-bold leading-none tracking-[-1px] text-[#1C1C1C]">
          Set up your discount
        </h2>
        <p className="w-87 text-center font-body text-base leading-[150%] text-[rgba(84,84,84,0.8)]">
          This screen adapts based on the offer type selected in Screen 1.
        </p>
      </div>

      {/* Frame 2147228412 — bordered panel */}
      <div className="flex w-full flex-col items-end gap-10 rounded-5 border border-[#EAEAEA] p-9">
        {/* ── Discount type ── */}
        <div className="flex w-full flex-col items-start gap-4">
          <h3 className="font-body text-xl font-medium leading-7.5 text-[#1C1C1C]">
            Discount type
          </h3>

          <div className="flex w-full flex-col items-start gap-2">
            <RadioRow
              label="Percentage off"
              selected={kind === 'percentage'}
              onSelect={() => setKind('percentage')}
              icon={
                kind === 'percentage' ? (
                  <RadioCheckedIcon size={16} />
                ) : (
                  <RadioUncheckedIcon size={16} />
                )
              }
            />
            <RadioRow
              label="Fixed amount off"
              selected={kind === 'fixed'}
              onSelect={() => setKind('fixed')}
              icon={
                kind === 'fixed' ? (
                  <RadioCheckedIcon size={16} />
                ) : (
                  <RadioUncheckedIcon size={16} />
                )
              }
            />
          </div>
        </div>

        {/* ── Discount value ── */}
        <div className="flex w-full flex-col items-start gap-4">
          <h3 className="font-body text-xl font-medium leading-7.5 text-[#1C1C1C]">
            Discount value
          </h3>

          <div className="flex w-full flex-col items-start gap-2">
            <label className="w-full font-body text-sm leading-5.25 text-[#1C1C1C]">
              {kind === 'percentage' ? 'Enter percentage' : 'Enter amount (₦)'}
            </label>

            <div className="flex h-14 w-full items-center justify-between rounded-2.5 bg-[#F4F4F4] p-2.5 opacity-40">
              <input
                type="text"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={kind === 'percentage' ? 'e.g. 20' : 'e.g. 5000'}
                className="w-full bg-transparent font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0]"
              />
            </div>
          </div>
        </div>

        {/* ── Price preview ── */}
        <div className="flex w-full flex-col items-start gap-4">
          <h3 className="font-body text-xl font-medium leading-7.5 text-[#1C1C1C]">
            Price preview
          </h3>

          <div className="flex w-full flex-col items-start gap-2">
            <label className="w-full font-body text-sm leading-5.25 text-[#1C1C1C]">
              New price
            </label>

            <div className="flex h-14 w-full items-center justify-between rounded-2.5 bg-[#F4F4F4] p-2.5 opacity-40">
              <span className="font-ui text-sm leading-6.5 text-black">
                ₦{summary.finalPrice.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* ── Discount summary ── */}
        <div className="flex w-full flex-col items-start gap-4">
          <h3 className="font-body text-xl font-medium leading-7.5 text-[#1C1C1C]">
            Discount summary
          </h3>

          <DiscountSummaryCard item={summary} />
        </div>
      </div>

      {/* Footer — Back + Continue */}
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

        <button
          type="button"
          onClick={() => onContinue?.({ kind, value })}
          className="flex h-14 w-87.5 items-center justify-center rounded-7.5 bg-[#27AE60] px-7 font-body text-base leading-6 text-white transition-colors hover:bg-[#219653] active:translate-y-px"
        >
          {continueLabel}
        </button>
      </div>
    </section>
  );
}