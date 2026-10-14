import { useState } from 'react';
import type { OfferType, OfferTypeTint } from '../../types/marketplace';
import { offerTypes } from '../../data/offerTypes';
import { LightningIcon, PackageIcon, TagIcon, TruckIcon } from '../../components/icons'
import ProgressBar from '../../components/ui/ProgressBar';

const tintBg: Record<OfferTypeTint, string> = {
  blue:   'bg-[rgba(11,132,254,0.06)]',
  red:    'bg-[rgba(233,58,15,0.06)]',
  green:  'bg-[rgba(39,174,96,0.06)]',
  purple: 'bg-[rgba(177,11,254,0.06)]',
};

const iconMap = {
  tag:       TagIcon,
  package:   PackageIcon,
  truck:     TruckIcon,
  lightning: LightningIcon,
} as const;

interface Props {
  types?: OfferType[];
  initialSelected?: string;
  selectedId?: string;
  onSelect?: (id: string) => void;
  onContinue?: (id: string) => void;
  continueLabel?: string;
}

export function OfferTypeSelector({
  types = offerTypes,
  selectedId,
  onSelect,
  onContinue,
  continueLabel = 'Continue',
}: Props) {
  const [internal, setInternal] = useState<string>(types[0]?.id ?? '');
  const active = selectedId ?? internal;

  const handleSelect = (id: string) => {
    setInternal(id);
    onSelect?.(id);
  };

  return (
    // Frame 2147228408
    <section className="mx-auto flex w-105 flex-col items-center gap-10">
      {/* Frame 2147227971 — header */}
      <div className="flex w-87 flex-col items-center gap-4">
        <ProgressBar currentStep={1} totalSteps={5} />
        <h2 className="w-74 text-center font-body text-xl font-bold leading-none tracking-[-1px] text-[#1C1C1C]">
          What kind of offer is this?
        </h2>
        <p className="w-87 text-center font-body text-base leading-[150%] text-[rgba(84,84,84,0.8)]">
          Select the type of offer you want to run.
        </p>
      </div>

      {/* Frame 2147227979 — 2×2 grid */}
      <div className="grid w-105 grid-cols-2 gap-5">
        {types.map((type) => {
          const Icon = iconMap[type.icon];
          const isActive = active === type.id;

          return (
            // Frame 2147227975 / 2147227976 / 2147227978 / 2147227977
            <button
              key={type.id}
              type="button"
              onClick={() => handleSelect(type.id)}
              aria-pressed={isActive}
              className={`relative flex h-50 w-50 items-center justify-center rounded-2.5 bg-white transition-all ${
                isActive
                  ? 'border border-[#27AE60] shadow-[5px_5px_37.5px_rgba(202,202,202,0.25)]'
                  : 'border border-[#EAEAEA] hover:border-[#27AE60]/40'
              }`}
            >
              {/* Frame 2147227982 / 2147227983 — selected dot (top-left) */}
              {isActive && (
                <span className="absolute left-1.5 top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[rgba(39,174,96,0.3)]">
                  <span className="block h-2 w-2 rounded-full bg-[#27AE60]" />
                </span>
              )}

              {/* Frame 2147227980 — icon + label */}
              <div className="flex flex-col items-center gap-4">
                <span
                  className={`flex h-12.25 w-12.25 items-center justify-center rounded-2.5 ${tintBg[type.tint]}`}
                >
                  <Icon
                    className="block h-6.75 w-6.75"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-center font-body text-base font-medium leading-[150%] tracking-[-1px] text-[#1C1C1C]">
                  {type.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Button */}
      <button
        type="button"
        onClick={() => onContinue?.(active)}
        className="flex h-14 w-87.5 items-center justify-center rounded-7.5 bg-[#27AE60] px-7 font-body text-base leading-6 text-white transition-colors hover:bg-[#219653] active:translate-y-px"
      >
        {continueLabel}
      </button>
    </section>
  );
}