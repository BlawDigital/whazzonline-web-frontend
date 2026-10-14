import { storeList } from '../../data/marketplace';
import { Pagination } from '../../components/ui/Pagination';
import { StoreRow } from './StoreRow';

export function StoreListSection() {
  return (
    // Frame 2147228526
    <section className="flex w-full flex-col items-start gap-8">
      {/* Frame 2147228009 — header row */}
      <div className="flex w-full items-center justify-between">
        {/* Frame 2147228007 */}
        <div className="flex w-125.75 max-w-full flex-col items-start">
          <h2 className="font-ui text-[32px] font-bold leading-12 tracking-[-0.8px] text-[#1C1C1C]">
            For Merchants saved as Contact
          </h2>
          <p className="font-ui text-base leading-6 text-[#545454]">
            Check out other offers sfrom your saved contact
          </p>
        </div>
      </div>

      {/* Frame 2147228542 — the 4 store rows */}
      <div className="flex flex-col items-start gap-7.25">
        {storeList.map((store) => (
          <StoreRow key={store.id} store={store} />
        ))}
      </div>

      {/* Frame 2147228050 — pagination */}
      <Pagination totalPages={50} />
    </section>
  );
}