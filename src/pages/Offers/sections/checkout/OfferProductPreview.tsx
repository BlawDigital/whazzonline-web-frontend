'use client';

import { useMemo, useState } from 'react';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import ProgressBar from '../../components/ui/ProgressBar';

/* ─── Types ─── */
interface Props {
  pageTitle?: string;
  productName?: string;
  sku?: string;
  inStock?: boolean;
  heroImageUrl?: string;
  thumbnails?: string[];
  runsFor?: string;
  startsAt?: string;
  /* ── Discount inputs (from the config step) ── */
  discountKind?: 'percentage' | 'fixed';
  discountValue?: string;
  originalPrice?: number;
  onContinue?: () => void;
  continueLabel?: string;
}

export function OfferProductView({
  pageTitle = '',
  productName = '',
  sku = '',
  inStock = true,
  heroImageUrl,
  thumbnails,
  runsFor = '',
  startsAt = '',
  discountKind = 'percentage',
  discountValue = '',
  originalPrice = 18500,
  onContinue,
  continueLabel = '',
}: Props) {
  /* ── Compute price + discount % from the discount inputs ── */
  const { price, discountPercent } = useMemo(() => {
    const input = Number(discountValue) || 0;

    if (input <= 0) {
      return { price: originalPrice, discountPercent: 0 };
    }

    if (discountKind === 'percentage') {
      const final = Math.max(0, Math.round(originalPrice * (1 - input / 100)));
      return { price: final, discountPercent: Math.round(input) };
    }

    // fixed amount off
    const final = Math.max(0, originalPrice - input);
    const percent =
      originalPrice > 0
        ? Math.round(((originalPrice - final) / originalPrice) * 100)
        : 0;
    return { price: final, discountPercent: percent };
  }, [discountKind, discountValue, originalPrice]);

  const gallery =
    thumbnails && thumbnails.length > 0
      ? thumbnails
      : [heroImageUrl, undefined, undefined, undefined];

  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = gallery[activeIndex] ?? heroImageUrl;

  return (
    <div className="mx-auto flex w-full max-w-[749px] flex-col items-center gap-16">
      <ProgressBar currentStep={5} totalSteps={5} />

      {/* ── Frame 2147227825 — page title ── */}
      <h1 className="w-full font-body text-[32px] font-medium leading-none tracking-[-1px] text-[#1C1C1C]">
        {pageTitle}
      </h1>

      {/* ── Frame 2147228421 — content wrapper ── */}
      <div className="flex w-full flex-col items-start gap-8">
        {/* ── Frame 2147228420 ── */}
        <div className="flex w-full flex-col items-start gap-10">
          {/* ── Frame 2147228419 ── */}
          <div className="flex w-full flex-col items-start gap-8">
            {/* ── Frame 2147228142 — gallery ── */}
            <div className="flex w-full flex-col items-center gap-6">
              <div
                className="flex h-[600px] w-full items-center justify-center overflow-hidden rounded-[30px] border-[2.44046px] border-[#F4F4F4] bg-[#F8F8F8]"
                style={
                  activeImage
                    ? {
                        backgroundImage: `url(${activeImage})`,
                        backgroundSize: 'contain',
                        backgroundPosition: 'center',
                        backgroundRepeat: 'no-repeat',
                      }
                    : undefined
                }
              >
                {!activeImage && (
                  <div className="h-[530px] w-[613px] max-w-full rounded bg-[linear-gradient(135deg,#e8e8e8_0%,#d4d4d4_100%)]" />
                )}
              </div>

              {/* Thumbnails — Frame 2147228141 */}
              <div className="flex items-center gap-5">
                {gallery.slice(0, 4).map((thumb, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    className={`flex h-[150px] w-[150px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border-[2.44046px] bg-[#F8F8F8] transition-colors ${
                      i === activeIndex
                        ? 'border-[#27AE60]'
                        : 'border-[#F4F4F4]'
                    }`}
                    style={
                      thumb
                        ? {
                            backgroundImage: `url(${thumb})`,
                            backgroundSize: 'contain',
                            backgroundPosition: 'center',
                            backgroundRepeat: 'no-repeat',
                          }
                        : undefined
                    }
                  >
                    {!thumb && (
                      <div className="h-[106px] w-[122px] rounded bg-[linear-gradient(135deg,#ececec_0%,#dadada_100%)]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* ── Frame 2147228156 — product info ── */}
            <div className="flex w-[406px] flex-col items-start gap-9">
              <div className="flex w-full flex-col items-start gap-2">
                <h2 className="w-full font-body text-[36px] font-bold leading-[45px] text-[#1C1C1C]">
                  {productName}
                </h2>

                <div className="flex w-full items-center gap-2">
                  <span className="font-body text-[14px] font-normal leading-5 tracking-[0.00195em] text-[#666666]">
                    {sku}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[#EAEAEA]" />
                  <span
                    className={`font-body text-[14px] font-medium leading-5 tracking-[0.00781em] ${
                      inStock ? 'text-[#27AE60]' : 'text-[#E93A0F]'
                    }`}
                  >
                    {inStock ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
              </div>

              {/* ── Frame 2147228143 — price row ── */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-4">
                  <span className="font-body text-[30px] font-bold leading-6 text-[#1C1C1C]">
                    ₦{price.toLocaleString()}
                  </span>
                  <span className="font-body text-[20px] leading-6 text-[rgba(74,85,101,0.6)] line-through">
                    ₦{originalPrice.toLocaleString()}
                  </span>
                </div>

                {/* Discount pill — only when there's a discount */}
                {discountPercent > 0 && (
                  <span className="flex h-[27px] w-[70px] shrink-0 items-center justify-center gap-[8.36px] rounded-[25.0769px] bg-[rgba(39,174,96,0.1)] px-3 py-[5px]">
                    <span className="font-body text-[10px] font-bold leading-[22px] text-[#27AE60]">
                      −{discountPercent}%
                    </span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ── Frame 2147228418 — details ── */}
          <div className="flex w-full flex-col items-start gap-6">
            {/* Block 1 — Frame 2147227678 */}
            <div className="flex w-full flex-col items-start gap-2">
              <p className="w-full font-body text-[14px] leading-[26px] text-[#1C1C1C]">
                Start time
              </p>
              <div className="flex items-start gap-2.5">
                <div className="flex items-center gap-4">
                  <span className="w-10 font-body text-[14px] leading-[26px] text-[#B2B2B2]">
                    For:
                  </span>
                  <span className="w-[78px] font-body text-[14px] leading-[26px] text-[#1C1C1C]">
                    {runsFor}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="w-[41px] font-body text-[14px] leading-[26px] text-[#B2B2B2]">
                    End time
                  </span>
                  <span className="w-14 font-body text-[14px] leading-[26px] text-[#1C1C1C]">
                    {startsAt}
                  </span>
                </div>
              </div>
            </div>

            {/* Block 2 — Frame 2147228413 */}
            <div className="flex w-full flex-col items-start gap-2">
              <p className="w-full font-body text-[14px] leading-[26px] text-[#1C1C1C]">
                Pricing
              </p>
              <div className="flex items-start gap-2.5">
                <div className="flex items-center gap-4">
                  <span className="w-10 font-body text-[14px] leading-[26px] text-[#B2B2B2]">
                    Price:
                  </span>
                  <span className="w-[78px] font-body text-[14px] leading-[26px] text-[#1C1C1C]">
                    ₦{price.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="w-[41px] font-body text-[14px] leading-[26px] text-[#B2B2B2]">
                    Was:
                  </span>
                  <span className="w-14 font-body text-[14px] leading-[26px] text-[#1C1C1C] line-through">
                    ₦{originalPrice.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex w-full items-center justify-center">
          <PrimaryButton width="sm" onClick={onContinue}>
            {continueLabel}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}