'use client';

import type {
  CoverVariant,
  FeaturedStore,
  LogoVariant,
} from '../../../types/marketplace';
import {
  HeartIcon,
  MapPinIcon,
  SealCheckIcon,
  ShieldCheckIcon,
} from '../../../components/icons';

/* ─── Cover gradients ─── */
const coverGradient: Record<CoverVariant, string> = {
  1: 'linear-gradient(135deg,#c9d6ff 0%,#e2e2e2 100%)',
  2: 'linear-gradient(135deg,#d4e4ff 0%,#f0f0f0 100%)',
  3: 'linear-gradient(135deg,#ffd9c2 0%,#fff0e6 100%)',
  4: 'linear-gradient(135deg,#c8f0d8 0%,#eefaf2 100%)',
};

/* ─── Logo mark — 3 variants ─── */
function LogoMark({ variant }: { variant: LogoVariant }) {
  if (variant === 'bars') {
    return (
      <div className="flex items-center" aria-hidden="true">
        <span className="mr-[-6.73px] block h-7.75 w-4.25 rounded-tr-[23.5455px] bg-[#221EDD]" />
        <span className="mr-[-6.73px] block h-7.75 w-4.25 rounded-tr-[23.5455px] bg-[#1916C0]" />
        <span className="block h-7.75 w-4.25 rounded-tr-[23.5455px] bg-[#0B089F]" />
      </div>
    );
  }

  if (variant === 'cross') {
    return (
      <svg
        width="36"
        height="30"
        viewBox="0 0 36 30"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M5.5 4.5 30.5 25.5"
          stroke="#000"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M30.5 4.5 5.5 25.5"
          stroke="#000"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <div
      className="h-9.75 w-9.75 rounded-[3px] bg-[#F47011]"
      aria-hidden="true"
    />
  );
}

/* ─── Props ─── */
interface Props {
  store: FeaturedStore;
}

/* ─── Component ─── */
export function StoreCard({ store }: Props) {
  const isRound = store.logoVariant === 'bars';

  return (
    <article className="relative h-53.25 w-97.5 shrink-0 overflow-hidden rounded-5 border border-[#F5F5F5] bg-[#F4F4F4]">
      {/* Cover */}
      <div
        className="absolute inset-x-0 top-0 h-21"
        style={{ background: coverGradient[store.coverVariant] }}
      />

      {/* Body */}
      <div className="absolute left-5 top-1/2 flex w-48.75 -translate-y-1/2 flex-col items-start gap-2">
        {/* Logo */}
        <div
          className={`flex h-19.75 w-19.75 shrink-0 items-center justify-center overflow-hidden border-2 border-white bg-[#E7E7E7] ${
            isRound ? 'rounded-full' : 'rounded-2.5'
          }`}
        >
          <LogoMark variant={store.logoVariant} />
        </div>

        {/* Info */}
        <div className="flex w-full flex-col items-start gap-1">
          {/* Name + verified */}
          <div className="flex items-center gap-1">
            <span className="whitespace-nowrap font-body text-sm font-medium leading-5.5 text-[#1C1C1C]">
              {store.name}
            </span>
            {store.verified && (
              <SealCheckIcon
                className="block h-4 w-4 shrink-0"
                aria-hidden="true"
              />
            )}
          </div>

          {/* Description */}
          <p className="font-body text-xs leading-[150%] text-[#1C1C1C]/80">
            {store.description}
          </p>

          {/* Category + location */}
          <div className="flex items-center gap-1 font-body text-xs leading-[150%] text-[#545454]/80">
            <span className="whitespace-nowrap">{store.category} ·</span>
            <span className="flex items-center gap-0.5 whitespace-nowrap">
              <MapPinIcon
                className="block h-3 w-3 shrink-0"
                aria-hidden="true"
              />
              {store.location}
            </span>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-2 font-body text-[10px] leading-[150%] text-[rgba(68,68,68,0.6)]">
            <span className="flex items-center gap-0.5 whitespace-nowrap">
              <HeartIcon className="block h-3 w-3 shrink-0" aria-hidden="true" />
              {store.loves.toLocaleString()} loves
            </span>
            <span className="flex items-center gap-0.5 whitespace-nowrap">
              <ShieldCheckIcon
                className="block h-3 w-3 shrink-0"
                aria-hidden="true"
              />
              Trust count: {store.trustCount.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}