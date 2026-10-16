'use client';

import { StepLayout } from '../../components/ui/StepLayout';
import { StepHeader } from '../../components/ui/StepHeader';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import {
  SealCheckIcon,
  MapPinIcon,
  HeartIcon,
  ShieldCheckIcon,
} from '../../components/icons';
import ProgressBar from '../../components/ui/ProgressBar';

/* ─── Types ─── */
interface Props {
  title?: string;
  endsInDays?: number;
  sellerName?: string;
  sellerInitials?: string;
  sellerDescription?: string;
  category?: string;
  location?: string;
  loves?: number;
  trustCount?: number;
  pitch?: string;
  heroImageUrl?: string;
  onContinue?: () => void;
  onBack?: () => void;
  continueLabel?: string;
}

export function OfferPreview({
  title = 'Weekend Flash Sale — 30% Off',
  endsInDays = 5,
  sellerName = 'Oden Store',
  sellerInitials = 'OD',
  sellerDescription = 'Street-ready fits for everyday Lagos.',
  category = 'Fashion & Apparel',
  location = 'Yaba, Lagos',
  loves = 2325,
  trustCount = 1035,
  pitch = 'This is not a regular sale. This is a flash sale — deep discount, hard deadline, limited stock. If you have been waiting for the right time to order, this is it.',
  heroImageUrl,
  onContinue,
  onBack,
  continueLabel = 'Next',
}: Props) {
  return (
    <StepLayout maxWidth="lg">
      <ProgressBar currentStep={5} totalSteps={5} />

      {/* ── Frame 2147227971 — header ── */}
      <StepHeader title="Review and Post" subtitle="" />

      {/* ── Frame 2147227736 — hero card ── */}
      <div
        className="relative h-[254.61px] w-185 max-w-full overflow-hidden rounded-[20px] bg-white"
        style={
          heroImageUrl
            ? {
                backgroundImage: `url(${heroImageUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }
            : {
                backgroundImage:
                  'linear-gradient(135deg,#2a2a2a 0%,#4a4a4a 100%)',
              }
        }
      >
        {/* Frame 2147227757 — gradient overlay */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[20px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(102,102,102,0) 0%, #000000 94.71%)',
          }}
        />

        {/* Frame 2147228009 — green banner */}
        <div className="absolute left-0 top-0 h-12.75 w-full bg-[#087259]">
          {/* Frame 2147228010 — banner row */}
          <div className="absolute left-0 top-1/2 flex h-6 w-full -translate-y-1/2 items-center justify-between gap-40 px-5">
            {/* Title */}
            <h3 className="line-clamp-1 font-body text-[20px] font-medium leading-[120%] tracking-[-1.08741px] text-white">
              {title}
            </h3>

            {/* Frame 2147228011 — pill */}
            <span className="flex h-6 w-26.5 shrink-0 items-center justify-center gap-2.5 rounded-[30px] bg-[rgba(255,255,255,0.08)] px-2.5 py-2">
              <span className="font-body text-[12px] font-normal leading-[123%] text-white">
                Ends in {endsInDays} days
              </span>
            </span>
          </div>
        </div>

        {/* Frame 2147227735 — seller info */}
        <div className="absolute left-3 top-14.5 flex items-start gap-[3.75px]">
          {/* Frame 2147227724 — avatar */}
          <div className="flex h-[37.07px] w-[37.07px] shrink-0 items-center justify-center rounded-full border-[0.938382px] border-white bg-[#E7E7E7]">
            <span className="font-body text-[12.1268px] leading-4.75 text-[#1C1C1C]">
              {sellerInitials}
            </span>
          </div>

          {/* Frame 2147227734 — info column */}
          <div className="flex flex-col items-start gap-[2.3px] pt-1">
            {/* Frame 2147227743 — name + verified */}
            <div className="flex items-center gap-[2.3px]">
              <span className="font-body text-[8.05804px] font-medium leading-3.25 text-white">
                {sellerName}
              </span>
              <SealCheckIcon className="block h-[9.21px] w-[9.21px] shrink-0" />
            </div>

            {/* Seller description */}
            <p className="font-body text-[10px] leading-[150%] text-[rgba(255,255,255,0.8)]">
              {sellerDescription}
            </p>

            {/* Frame 2147227745 + 2147227744 — category + location */}
            <div className="flex items-center gap-[2.3px]">
              <span className="font-body text-[10px] leading-[150%] text-[rgba(255,255,255,0.8)]">
                {category} ·
              </span>
              <span className="flex items-center">
                <MapPinIcon className="block h-[6.91px] w-[6.91px] shrink-0" />
                <span className="font-body text-[10px] leading-[150%] text-[rgba(255,255,255,0.8)]">
                  {location}
                </span>
              </span>
            </div>

            {/* Frame 2147227742 — loves + trust */}
            <div className="mt-1 flex items-center gap-[4.6px]">
              <span className="flex items-center gap-[1.15px]">
                <HeartIcon className="block h-[6.91px] w-[6.91px] shrink-0" />
                <span className="font-body text-[8px] leading-[150%] text-[rgba(255,255,255,0.6)]">
                  {loves.toLocaleString()} loves
                </span>
              </span>
              <span className="flex items-center gap-[1.15px]">
                <ShieldCheckIcon className="block h-[6.91px] w-[6.91px] shrink-0" />
                <span className="font-body text-[8px] leading-[150%] text-[rgba(255,255,255,0.6)]">
                  Trust count: {trustCount.toLocaleString()}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Pitch text */}
        <p className="absolute left-0 top-50 w-full px-4 font-body text-[14px] font-normal leading-[123%] text-white">
          {pitch}
        </p>
      </div>

      {/* ── Continue button ── */}
      <div className="flex items-center justify-center gap-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex h-14 items-center justify-center rounded-[30px] border border-[#EAEAEA] px-8 font-body text-[16px] leading-6 text-[#1C1C1C] transition-colors hover:bg-[#F4F4F4]"
          >
            Back
          </button>
        )}

        <PrimaryButton width="sm" onClick={onContinue}>
          {continueLabel}
        </PrimaryButton>
      </div>
    </StepLayout>
  );
}