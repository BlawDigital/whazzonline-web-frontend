'use client';

import { useState } from 'react';
import { StepLayout } from '../../components/ui/StepLayout';
import { StepHeader } from '../../components/ui/StepHeadet';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { FormSection } from '../../components/ui/FormSection';
import { DisabledField } from '../../components/ui/DisabledField';
import { ToggleField } from '../../components/ui/ToggleField';
import { RadioRow } from '../../components/ui/RadioRow';
import {
  RadioCheckedIcon,
  RadioUncheckedIcon,
} from '../../components/icons';

type DiscountKind = 'percentage' | 'fixed' | 'bogo';

interface Props {
  initialKind?: DiscountKind;
  onContinue?: (config: {
    kind: DiscountKind;
    value: string;
    stockLimitEnabled: boolean;
    stockLimit: string;
    maxOrderEnabled: boolean;
    maxOrder: string;
  }) => void;
  onBack?: () => void;
  continueLabel?: string;
}

export function FlashSalesConfig({
  initialKind = 'percentage',
  onContinue,
  onBack,
  continueLabel = 'Continue',
}: Props) {
  const [kind, setKind] = useState<DiscountKind>(initialKind);
  const [value, setValue] = useState('');
  const [stockLimitEnabled, setStockLimitEnabled] = useState(true);
  const [stockLimit, setStockLimit] = useState('');
  const [maxOrderEnabled, setMaxOrderEnabled] = useState(true);
  const [maxOrder, setMaxOrder] = useState('');

  const discountOptions: { id: DiscountKind; label: string }[] = [
    { id: 'percentage', label: 'Percentage off — flat % off each item' },
    { id: 'fixed',      label: 'Fixed amount off — subtract a set amount' },
    { id: 'bogo',       label: 'Buy one get one — free unit on every purchase' },
  ];

  return (
    <StepLayout maxWidth="lg">
      <StepHeader
        title="Set up your offer details"
        subtitle="Flash sales work best with a steep discount and a short window. The combination of a high saving and limited time is what drives buyers to act immediately."
        subtitleWidth="w-full"
      />

      {/* Bordered panel */}
      <div className="flex w-full flex-col items-end gap-10 rounded-5 border border-[#EAEAEA] p-9">
        {/* ── Discount type ── */}
        <FormSection heading="Discount type">
          <div className="flex w-full flex-col items-start gap-2">
            {discountOptions.map(({ id, label }) => (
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
        <FormSection heading="Discount value">
          <DisabledField
            label={kind === 'percentage' ? 'Enter percentage' : 'Enter amount (₦)'}
          >
            <input
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={kind === 'percentage' ? 'e.g. 50' : 'e.g. 5000'}
              className="w-full bg-transparent font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0]"
            />
          </DisabledField>
        </FormSection>

        {/* ── Stock limit (toggled) ── */}
        <ToggleField
          heading="Stock limit"
          enabled={stockLimitEnabled}
          onToggle={setStockLimitEnabled}
          label="Limit discount to (units)"
        >
          <input
            type="text"
            value={stockLimit}
            onChange={(e) => setStockLimit(e.target.value)}
            disabled={!stockLimitEnabled}
            placeholder={stockLimitEnabled ? 'e.g. 50' : 'Toggle on to set a limit'}
            className="w-full bg-transparent font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0] disabled:cursor-not-allowed"
          />
        </ToggleField>

        {/* ── Maximum order value (toggled) ── */}
        <ToggleField
          heading="Maximum order value"
          enabled={maxOrderEnabled}
          onToggle={setMaxOrderEnabled}
          label="Cap the discount at (₦)"
        >
          <input
            type="text"
            value={maxOrder}
            onChange={(e) => setMaxOrder(e.target.value)}
            disabled={!maxOrderEnabled}
            placeholder={maxOrderEnabled ? 'e.g. 25000' : 'Toggle on to set a cap'}
            className="w-full bg-transparent font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0] disabled:cursor-not-allowed"
          />
        </ToggleField>

        {/* ── Discount summary ── */}
        <FormSection heading="Discount summary">
          <DiscountSummaryCardPreview
            originalPrice={18500}
            value={value}
            kind={kind}
          />
        </FormSection>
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

        <PrimaryButton
          width="sm"
          onClick={() =>
            onContinue?.({
              kind,
              value,
              stockLimitEnabled,
              stockLimit,
              maxOrderEnabled,
              maxOrder,
            })
          }
        >
          {continueLabel}
        </PrimaryButton>
      </div>
    </StepLayout>
  );
}

/* ── Inline preview card — computes new price from the input ── */
function DiscountSummaryCardPreview({
  originalPrice,
  value,
  kind,
}: {
  originalPrice: number;
  value: string;
  kind: DiscountKind;
}) {
  const n = Number(value);
  const finalPrice =
    !n || Number.isNaN(n)
      ? originalPrice
      : kind === 'percentage'
        ? Math.max(0, Math.round(originalPrice * (1 - n / 100)))
        : Math.max(0, originalPrice - n);

  const savingsPercent =
    finalPrice < originalPrice
      ? Math.round(((originalPrice - finalPrice) / originalPrice) * 100)
      : 0;

  return (
    <div className="flex w-full flex-col items-start gap-3 rounded-6 bg-[#F8F8F8] p-6">
      <span className="font-body text-[11px] leading-4 text-[#444444]">
        Fashion &amp; Apparel
      </span>
      <span className="font-body text-[21.77px] font-bold leading-8.25 text-[#1C1C1C]">
        Linen Shirt
      </span>
      <span className="font-body text-[14.51px] leading-[22px] text-[#444444]">
        Save {savingsPercent}% today
      </span>
      <div className="flex items-center gap-[18.14px]">
        <span className="font-body text-[18.14px] leading-[22px] text-[rgba(28,28,28,0.3)] line-through">
          ₦{originalPrice.toLocaleString()}
        </span>
        <span className="font-body text-[18.14px] leading-[22px] text-[#1C1C1C]">
          ₦{finalPrice.toLocaleString()}
        </span>
      </div>
    </div>
  );
}