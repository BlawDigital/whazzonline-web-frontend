'use client';

import { StepLayout } from '../../components/ui/StepLayout';
import { StepHeader } from '../../components/ui/StepHeadet';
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
  continueLabel = 'Publish offer',
}: Props) {
  return (
    <StepLayout maxWidth="lg">
      {/* ── Frame 2147227971 — header (title only, no subtitle) ── */}
      <ProgressBar currentStep={5} totalSteps={5} />
      <StepHeader
        title="Review and Post"
        subtitle=""
      />

      {/* ── Frame 2147227736 — hero card (740 × 254.61) ── */}
      <div
        className="relative h-[254.61px] w-[740px] max-w-full overflow-hidden rounded-[20px] bg-white"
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
        {/* ── Frame 2147227757 — gradient overlay (flipped 180°) ──
            Figma: linear-gradient(180deg, #000000 5.29%, rgba(102,102,102,0) 100%)
                    + matrix(1, 0, 0, -1, 0, 0) — flipped vertically.
            Rendered as-is the top goes dark, bottom fades out. */}
        <div
          className="pointer-events-none absolute inset-0 rounded-[20px]"
          style={{
            background:
              'linear-gradient(180deg, rgba(102,102,102,0) 0%, #000000 94.71%)',
          }}
        />

        {/* ── Frame 2147228009 — green banner (740 × 51, top 0) ── */}
        <div className="absolute left-0 top-0 h-[51px] w-full bg-[#087259]">
          {/* ── Frame 2147228010 — banner row (740 × 24, vertically centered) ── */}
          <div className="absolute left-0 top-1/2 flex h-6 w-full -translate-y-1/2 items-center justify-between gap-[160px] px-5">
            {/* Title */}
            <h3 className="line-clamp-1 font-body text-[20px] font-medium leading-[120%] tracking-[-1.08741px] text-white">
              {title}
            </h3>

            {/* ── Frame 2147228011 — pill (106 × 24, padding 8px 10px, gap 10, radius 30) ── */}
            <span className="flex h-6 w-[106px] shrink-0 items-center justify-center gap-2.5 rounded-[30px] bg-[rgba(255,255,255,0.08)] px-2.5 py-2">
              <span className="font-body text-[12px] font-normal leading-[123%] text-white">
                Ends in {endsInDays} days
              </span>
            </span>
          </div>
        </div>

        {/* ── Frame 2147227735 — seller info (left 12, top 58, gap 3.75) ── */}
        <div className="absolute left-3 top-[58px] flex items-start gap-[3.75px]">
          {/* Frame 2147227724 — avatar (37.07 × 37.07) */}
          <div className="flex h-[37.07px] w-[37.07px] shrink-0 items-center justify-center rounded-full border-[0.938382px] border-white bg-[#E7E7E7]">
            <span className="font-body text-[12.1268px] leading-[19px] text-[#1C1C1C]">
              {sellerInitials}
            </span>
          </div>

          {/* Frame 2147227734 — info column (181 × 73.91, gap 2.3) ── */}
          <div className="flex flex-col items-start gap-[2.3px] pt-1">
            {/* Frame 2147227743 — name + verified (gap 2.3) ── */}
            <div className="flex items-center gap-[2.3px]">
              <span className="font-body text-[8.05804px] font-medium leading-[13px] text-white">
                {sellerName}
              </span>
              <SealCheckIcon className="block h-[9.21px] w-[9.21px] shrink-0" />
            </div>

            {/* Seller description (font 10, LH 150%) ── */}
            <p className="font-body text-[10px] leading-[150%] text-[rgba(255,255,255,0.8)]">
              {sellerDescription}
            </p>

            {/* Frame 2147227745 + 2147227744 — category + location (gap 2.3) ── */}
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

            {/* Frame 2147227742 — loves + trust (gap 4.6) ── */}
            <div className="mt-1 flex items-center gap-[4.6px]">
              {/* Frame 2147227740 — loves (gap 1.15) ── */}
              <span className="flex items-center gap-[1.15px]">
                <HeartIcon className="block h-[6.91px] w-[6.91px] shrink-0" />
                <span className="font-body text-[8px] leading-[150%] text-[rgba(255,255,255,0.6)]">
                  {loves.toLocaleString()} loves
                </span>
              </span>

              {/* Frame 2147227741 — trust (gap 1.15) ── */}
              <span className="flex items-center gap-[1.15px]">
                <ShieldCheckIcon className="block h-[6.91px] w-[6.91px] shrink-0" />
                <span className="font-body text-[8px] leading-[150%] text-[rgba(255,255,255,0.6)]">
                  Trust count: {trustCount.toLocaleString()}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* ── Pitch text — absolute, top 200, full width ── */}
        <p className="absolute left-0 top-[200px] w-full px-4 font-body text-[14px] font-normal leading-[123%] text-white">
          {pitch}
        </p>
      </div>

      {/* ── Continue button ── */}
      <div className="flex items-center justify-center gap-4">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex h-14 items-center justify-center rounded-[30px] border border-[#EAEAEA] px-8 font-body text-[16px] leading-[24px] text-[#1C1C1C] transition-colors hover:bg-[#F4F4F4]"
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