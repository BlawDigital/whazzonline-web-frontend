'use client';

import { useNavigate } from 'react-router-dom';
import AppHeader from '../../../../components/layout/AppHeader';
import AppFooter from '../../../../features/onboarding/components/layout/AppFooter';
import { PromoHero } from './PromoHero';
import { StoreListSection } from './components/StoreListSection';
import { FeaturedStoreCards } from './components/FeaturedStoreCards';

export default function MarketplacePage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen w-full flex-col bg-white">
      <AppHeader />

      {/* Frame 2147228544 — outer wrapper (1528px, gap 64) */}
      <main className="flex w-full flex-1 justify-center px-4 pb-20 pt-20 md:px-6">
        <div className="flex w-full max-w-382 flex-col items-start gap-16">
          {/* ── Frame 2147228543 — hero + promo card ── */}
          <PromoHero
            onCta={() => navigate('/offers/create')}
          />

          {/* ── Frame 2147228526 — store list + pagination ── */}
          <StoreListSection />

          {/* ── Frame 2147228015 — featured store cards ── */}
          <FeaturedStoreCards />
        </div>
      </main>  

      <AppFooter />
    </div>
  );
}