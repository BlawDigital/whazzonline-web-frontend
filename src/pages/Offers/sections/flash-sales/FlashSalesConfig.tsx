'use client';

import { useState } from 'react';
import { StepLayout } from '../../components/ui/StepLayout';
import { StepHeader } from '../../components/ui/StepHeader';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { FormSection } from '../../components/ui/FormSection';
import { DisabledField } from '../../components/ui/DisabledField';
import { ToggleField } from '../../components/ui/ToggleField';
import { RadioRow } from '../../components/ui/RadioRow';
import {
  RadioCheckedIcon,
  RadioUncheckedIcon,
} from '../../components/icons';

/* ─── Types ─── */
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
        title="Set up your flash sale"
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
            label={
              kind === 'percentage'
                ? 'Enter percentage'
                : kind === 'fixed'
                  ? 'Enter amount (₦)'
                  : 'Buy-one-get-one free'
            }
          >
            <input
              type="text"
              inputMode="numeric"
              value={value}
              onChange={(e) => setValue(e.target.value.replace(/[^0-9]/g, ''))}
              disabled={kind === 'bogo'}
              placeholder={
                kind === 'percentage'
                  ? 'e.g. 50'
                  : kind === 'fixed'
                    ? 'e.g. 5000'
                    : 'Not applicable for BOGO'
              }
              className="w-full bg-transparent font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0] disabled:cursor-not-allowed"
            />
          </DisabledField>
        </FormSection>

        {/* ── Stock limit ── */}
        <ToggleField
          heading="Stock limit"
          enabled={stockLimitEnabled}
          onToggle={setStockLimitEnabled}
          label="Limit discount to (units)"
        >
          <input
            type="text"
            inputMode="numeric"
            value={stockLimit}
            onChange={(e) =>
              setStockLimit(e.target.value.replace(/[^0-9]/g, ''))
            }
            disabled={!stockLimitEnabled}
            placeholder={
              stockLimitEnabled ? 'e.g. 50' : 'Toggle on to set a limit'
            }
            className="w-full bg-transparent font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0] disabled:cursor-not-allowed"
          />
        </ToggleField>

        {/* ── Maximum order value ── */}
        <ToggleField
          heading="Maximum order value"
          enabled={maxOrderEnabled}
          onToggle={setMaxOrderEnabled}
          label="Cap the discount at (₦)"
        >
          <input
            type="text"
            inputMode="numeric"
            value={maxOrder}
            onChange={(e) =>
              setMaxOrder(e.target.value.replace(/[^0-9]/g, ''))
            }
            disabled={!maxOrderEnabled}
            placeholder={
              maxOrderEnabled ? 'e.g. 25000' : 'Toggle on to set a cap'
            }
            className="w-full bg-transparent font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0] disabled:cursor-not-allowed"
          />
        </ToggleField>

        {/* ── Discount summary ── */}
        <FormSection heading="Discount summary">
          <div className="flex w-full flex-col gap-2.5">
            <div className="flex items-center gap-4 font-body text-sm leading-6.5">
              <span className="w-20 text-[#B2B2B2]">Type:</span>
              <span className="text-[#1C1C1C]">
                {discountOptions.find((o) => o.id === kind)?.label ?? '—'}
              </span>
            </div>
            <div className="flex items-center gap-4 font-body text-sm leading-6.5">
              <span className="w-20 text-[#B2B2B2]">Value:</span>
              <span className="text-[#1C1C1C]">
                {kind === 'percentage'
                  ? value
                    ? `${value}%`
                    : 'Not set'
                  : kind === 'fixed'
                    ? value
                      ? `₦${Number(value).toLocaleString()}`
                      : 'Not set'
                    : 'BOGO'}
              </span>
            </div>
            <div className="flex items-center gap-4 font-body text-sm leading-6.5">
              <span className="w-20 text-[#B2B2B2]">Stock limit:</span>
              <span className="text-[#1C1C1C]">
                {stockLimitEnabled
                  ? stockLimit
                    ? `${stockLimit} units`
                    : 'Not set'
                  : 'No limit'}
              </span>
            </div>
            <div className="flex items-center gap-4 font-body text-sm leading-6.5">
              <span className="w-20 text-[#B2B2B2]">Max order:</span>
              <span className="text-[#1C1C1C]">
                {maxOrderEnabled
                  ? maxOrder
                    ? `₦${Number(maxOrder).toLocaleString()}`
                    : 'Not set'
                  : 'No cap'}
              </span>
            </div>
          </div>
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