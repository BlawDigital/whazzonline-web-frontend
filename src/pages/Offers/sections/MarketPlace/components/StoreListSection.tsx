'use client';

import { storeList } from './marketplace';
import { Pagination } from '../../../components/ui/Pagination';
import { StoreRow } from './StoreRow';

export function StoreListSection() {
  return (
    <section className="flex w-full flex-col items-start gap-8">
      {/* Header */}
      <div className="flex w-full items-center justify-between">
        <div className="flex w-125.75 max-w-full flex-col items-start">
          <h2 className="font-ui text-[32px] font-bold leading-12 tracking-[-0.8px] text-[#1C1C1C]">
            For Merchants saved as contact
          </h2>
          <p className="font-ui text-base leading-6 text-[#545454]">
            Check out other offers from your saved contact
          </p>
        </div>
      </div>

      {/* Store rows */}
      <div className="flex flex-col items-start gap-7.25">
        {storeList.map((store) => (
          <StoreRow key={store.id} store={store} />
        ))}
      </div>

      {/* Pagination */}
      <Pagination totalPages={50} />
    </section>
  );
}