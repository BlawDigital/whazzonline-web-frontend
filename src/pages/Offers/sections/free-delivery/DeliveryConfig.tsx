'use client';

import { useState } from 'react';
import { StepLayout } from '../../components/ui/StepLayout'
import { StepHeader } from '../../components/ui/StepHeader';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { FormSection } from '../../components/ui/FormSection';
import { DisabledField } from '../../components/ui/DisabledField';
import { RadioRow } from '../../components/ui/RadioRow'
import {
  RadioCheckedIcon,
  RadioUncheckedIcon,
} from '../../components/icons'

type DeliveryKind = 'free' | 'reduced';
type Location = 'lagos' | 'nationwide' | 'pickup';

interface Props {
  initialKind?: DeliveryKind;
  initialLocation?: Location;
  onContinue?: (config: {
    kind: DeliveryKind;
    reducedValue: string;
    minimumOrder: string;
    location: Location;
  }) => void;
  onBack?: () => void;
  continueLabel?: string;
}

export function DeliveryConfig({
  initialKind = 'free',
  initialLocation = 'lagos',
  onContinue,
  onBack,
  continueLabel = 'Continue',
}: Props) {
  const [kind, setKind] = useState<DeliveryKind>(initialKind);
  const [location, setLocation] = useState<Location>(initialLocation);
  const [reducedValue, setReducedValue] = useState('');
  const [minimumOrder, setMinimumOrder] = useState('');

  const deliveryOptions: { id: DeliveryKind; label: string }[] = [
    { id: 'free',    label: 'Free delivery - buyer pays nothing' },
    { id: 'reduced', label: 'Reduced delivery — set a flat delivery fee' },
  ];

  const locationOptions: { id: Location; label: string }[] = [
    { id: 'lagos',      label: 'Local only - within my area' },
    { id: 'nationwide', label: 'State only - within [State]' },
    { id: 'pickup',     label: 'National - across Nigeria ' },
  ];

  const isReduced = kind === 'reduced';

  return (
    <StepLayout maxWidth="lg">
      <StepHeader
        title="Set up your delivery offer"
        subtitle="This screen adapts based on the offer type selected in Screen 1."
      />

      {/* Bordered panel — Frame 2147228412 */}
      <div className="flex w-full flex-col items-end gap-10 rounded-5 border border-[#EAEAEA] p-9">
        {/* ── Delivery offer type — Frame 2147227919 ── */}
        <FormSection heading="Delivery offer type">
          <div className="flex w-full flex-col items-start gap-2">
            {deliveryOptions.map(({ id, label }) => (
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

        {/* ── If reduced delivery — Frame 2147228409 ── */}
        <FormSection heading="If reduced delivery:">
          <DisabledField label="Amount customer pays (₦)">
            <input
              type="text"
              value={reducedValue}
              onChange={(e) => setReducedValue(e.target.value)}
              disabled={!isReduced}
              placeholder={isReduced ? 'e.g. 1500' : 'Select "Reduced" above'}
              className="w-full bg-transparent font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0] disabled:cursor-not-allowed"
            />
          </DisabledField>
        </FormSection>

        {/* ── Minimum order value — Frame 2147228410 ── */}
        <FormSection heading="Minimum order value to qualify (optional)">
          <DisabledField label="Spend at least (₦)">
            <input
              type="text"
              value={minimumOrder}
              onChange={(e) => setMinimumOrder(e.target.value)}
              placeholder="e.g. 10000"
              className="w-full bg-transparent font-body text-sm leading-6.5 text-[#1C1C1C] outline-none placeholder:text-[#A0A0A0]"
            />
          </DisabledField>
        </FormSection>

        {/* ── Applicable locations — Frame 2147228411 ── */}
        <FormSection heading="Applicable locations">
          <div className="flex w-full flex-col items-start gap-2">
            {locationOptions.map(({ id, label }) => (
              <RadioRow
                key={id}
                label={label}
                selected={location === id}
                onSelect={() => setLocation(id)}
                icon={
                  location === id ? (
                    <RadioCheckedIcon size={16} />
                  ) : (
                    <RadioUncheckedIcon size={16} />
                  )
                }
              />
            ))}
          </div>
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
            onContinue?.({ kind, reducedValue, minimumOrder, location })
          }
        >
          {continueLabel}
        </PrimaryButton>
      </div>
    </StepLayout>
  );
}