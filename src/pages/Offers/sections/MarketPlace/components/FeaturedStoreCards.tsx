'use client';

import type { FeaturedStore } from '../../../types/marketplace';
import { featuredStores } from './marketplace'
import { StoreCard } from '../components/StoreCard'

interface Props {
  stores?: FeaturedStore[];
  title?: string;
  subtitle?: string;
}

export function FeaturedStoreCards({
  stores = featuredStores,
  title = 'Featured Stores',
  subtitle = 'Handpicked brands from across Lagos.',
}: Props) {
  return (
    <section className="flex w-full flex-col items-start gap-8">
      {/* Header */}
      <div className="flex w-full items-center justify-between">
        <div className="flex w-100.25 max-w-full flex-col items-start">
          <h2 className="font-ui text-[32px] font-bold leading-12 tracking-[-0.8px] text-[#1C1C1C]">
            {title}
          </h2>
          <p className="font-ui text-base leading-6 text-[#545454]">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Cards */}
      <div className="flex w-full flex-wrap items-center gap-6">
        {stores.map((store) => (
          <StoreCard key={store.id} store={store} />
        ))}
      </div>
    </section>
  );
}