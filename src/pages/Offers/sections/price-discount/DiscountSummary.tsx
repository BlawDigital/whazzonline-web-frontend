'use client';

import { useMemo, useState } from 'react';
import type {
  DiscountKind,
  DiscountSummaryItem,
} from '../../types/marketplace';
import { StepLayout } from '../../components/ui/StepLayout';
import { StepHeader } from '../../components/ui/StepHeader';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { FormSection } from '../../components/ui/FormSection';
import { RadioRow } from '../../components/ui/RadioRow';
import {
  RadioCheckedIcon,
  RadioUncheckedIcon,
} from '../../components/icons';
import { DiscountSummaryCard } from './DiscountSummaryCard';

interface Props {
  summary?: DiscountSummaryItem;
  initialKind?: DiscountKind;
  onContinue?: (payload: {
    kind: DiscountKind;
    discountInput: string;
    finalPrice: string;
    originalPrice: string;
  }) => void;
  onBack?: () => void;
  continueLabel?: string;
}
const DEFAULT_SUMMARY: DiscountSummaryItem = {
  id: 'sum-1',
  name: 'Givenchy Bag',
  category: 'Calvin Klein lather wristwatch',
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

  /* Manual price override — empty means "auto-calculate" */
  const [manualPrice, setManualPrice] = useState('');

  /* Auto-computed price from the discount value */
  const autoPrice = useMemo(() => {
    const n = Number(value);
    if (!n || Number.isNaN(n)) return summary.finalPrice;
    return kind === 'percentage'
      ? Math.max(0, Math.round(summary.originalPrice * (1 - n / 100)))
      : Math.max(0, summary.originalPrice - n);
  }, [value, kind, summary.originalPrice, summary.finalPrice]);

  /* Displayed price — manual overrides the auto value */
  const newPrice = manualPrice !== '' ? manualPrice : autoPrice.toString();

  const radioOptions: { id: DiscountKind; label: string }[] = [
    { id: 'percentage', label: 'Flash Sales' },
    { id: 'fixed',      label: 'Distress Sales' },
  ];

  return (
    <StepLayout maxWidth="lg">
      <StepHeader
        title="Set up your discount"
        subtitle="This screen adapts based on the offer type selected in Screen 1."
      />

      {/* Frame 2147228412 — bordered panel */}
      <div className="flex w-full flex-col items-end gap-10 rounded-5 border border-[#EAEAEA] p-9">
        {/* ── Discount type ── */}
        <FormSection heading="Discount type">
          <div className="flex w-full flex-col items-start gap-2">
            {radioOptions.map(({ id, label }) => (
              <RadioRow
                key={id}
                label={label}
                selected={kind === id}
                onSelect={() => setKind(id)}
                icon={
                  kind === id ? (
                    <RadioCheckedIcon size={16} />
                  ) : (
                    <RadioUncheckedIcon size={16} />
                  )
                }
              />
            ))}
          </div>
        </FormSection>

        {/* ── Discount value ── */}
        <FormSection heading="Discount type">
          <div className="flex w-full flex-col items-start gap-2">
            <label
              htmlFor="discount-value"
              className="w-full font-body text-sm leading-5.25 text-[#1C1C1C]"
            >
              {kind === 'percentage' ? 'Number Input' : 'Number input'}
            </label>

            <div className="flex h-14 w-full items-center rounded-2.5 bg-[#F4F4F4] p-2.5 focus-within:ring-2 focus-within:ring-[#27AE60]">
              <input
                id="discount-value"
                type="text"
                inputMode="numeric"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value.replace(/[^0-9]/g, ''));
                  setManualPrice(''); // reset override when discount changes
                }}
                placeholder={kind === 'percentage' ? 'e.g. 20' : 'e.g. 5000'}
                className="w-full bg-transparent font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0]"
              />
            </div>
          </div>
        </FormSection>

        {/* ── Price preview (editable) ── */}
        <FormSection heading="Price preview">
          <div className="flex w-full flex-col items-start gap-2">
            <label
              htmlFor="price-preview"
              className="w-full font-body text-sm leading-5.25 text-[#1C1C1C]"
            >
              New price (₦)
            </label>

            <div className="flex h-14 w-full items-center rounded-2.5 bg-[#F4F4F4] p-2.5 focus-within:ring-2 focus-within:ring-[#27AE60]">
              <input
                id="price-preview"
                type="text"
                inputMode="numeric"
                value={newPrice}
                onChange={(e) =>
                  setManualPrice(e.target.value.replace(/[^0-9]/g, ''))
                }
                placeholder="Enter the offer price"
                className="w-full bg-transparent font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0]"
              />
            </div>
          </div>
        </FormSection>

        {/* ── Discount summary ── */}
        <FormSection heading="Discount summary">
          <DiscountSummaryCard
            item={{
              ...summary,
              finalPrice: Number(newPrice) || summary.finalPrice,
            }}
          />
        </FormSection>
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
  onClick={() =>
    onContinue?.({
      kind,
      discountInput: value,              // raw user input ("20" or "5000")
      finalPrice: newPrice,              // computed final price
      originalPrice: summary.originalPrice.toString(),
    })
  }
>
  {continueLabel}
</PrimaryButton>
      </div>
    </StepLayout>
  );
}