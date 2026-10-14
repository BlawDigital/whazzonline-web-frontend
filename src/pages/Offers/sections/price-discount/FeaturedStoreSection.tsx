import type { FeaturedStore } from '../../types/marketplace';
import { featuredStores } from '../../data/marketplace';
import { StoreCard } from '../../components/ui/StoreCard';

interface Props {
  /** Optional override — defaults to the shared featuredStores dataset */
  stores?: FeaturedStore[];
  title?: string;
  subtitle?: string;
}

export function FeaturedStoreCards({
  stores = featuredStores,
  title = 'Explore More Offers',
  subtitle = 'Check out other offers from your other merchants',
}: Props) {
  return (
    // Frame 2147228015
    <section className="flex w-full flex-col items-start gap-8">
      {/* Frame 2147228009 — header row */}
      <div className="flex w-full items-center justify-between">
        {/* Frame 2147228007 */}
        <div className="flex w-100.25 max-w-full flex-col items-start">
          <h2 className="font-ui text-[32px] font-bold leading-12 tracking-[-0.8px] text-[#1C1C1C]">
            {title}
          </h2>
          <p className="font-ui text-base leading-6 text-[#545454]">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Frame 2147228010 — 4-card row */}
      <div className="flex w-full flex-wrap items-center gap-6">
        {stores.map((store) => (
          <StoreCard key={store.id} store={store} />
        ))}
      </div>
    </section>
  );
}