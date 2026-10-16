'use client';

import { Gift } from 'iconsax-react';
import { PrimaryButton } from '../../components/ui/PrimaryButton';

interface Props {
  heading?: string;
  message?: string;
  ctaLabel?: string;
  onCta?: () => void;
}

export function PromoHero({
  heading = 'Shop by Category',
  message = 'Scan business cards, import from LinkedIn, Instagram & more',
  ctaLabel = 'Scan business cards',
  onCta,
}: Props) {
  return (
    <section className="flex w-full flex-col items-start justify-center gap-5">
      {/* Heading — 32px, Inter Bold, -0.8px tracking */}
      <h2 className="font-ui text-[32px] font-bold leading-12 tracking-[-0.8px] text-[#1C1C1C]">
        {heading}
      </h2>

      {/* Frame 2147227872 — centered promo card (gap 26) */}
      <div className="flex w-full flex-col items-center justify-end gap-6.5">
        {/* Frame 2147227875 — icon + text + button (418 × 196, gap 16) */}
        <div className="flex w-[418px] max-w-full flex-col items-center gap-4">
          {/* Heart container — 150 × 150 with gift glyph */}
          <div className="flex h-37.5 w-37.5 items-center justify-center">
            <Gift
              size={118}
              color="#C0C0C0"
              variant="Linear"
              aria-hidden="true"
            />
          </div>

          {/* Pitch — 418 × 30, Poppins Bold 20/30 */}
          <p className="w-full text-center font-body text-xl font-bold leading-7.5 text-[#212121]">
            {message}
          </p>

          {/* Button — 350 × 56, radius 30 */}
          <PrimaryButton width="sm" onClick={onCta}>
            {ctaLabel}
          </PrimaryButton>
        </div>
      </div>
    </section>
  );
}