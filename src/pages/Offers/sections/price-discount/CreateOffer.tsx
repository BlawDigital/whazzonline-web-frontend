import { GiftIcon } from '../../components/icons';

export function CreateOffer() {
  return (
    <section className="flex w-full flex-col items-start justify-center gap-5">
      <h2 className="font-ui text-[32px] font-bold leading-12 tracking-[-0.8px] text-[#1C1C1C]">
        My Offers
      </h2>

      <div className="flex w-full flex-col items-center justify-end gap-6.5">
        <div className="flex w-104.5 max-w-full flex-col items-center gap-4">
          <div className="flex h-37.5 w-37.5 items-center justify-center">
            <GiftIcon className="h-29.5 w-29.5" aria-hidden="true" />
          </div>

          <h3 className="w-full text-center font-body text-xl font-bold leading-7.5 text-[#212121]">
            No offfers created yet
          </h3>

          <button
            type="button"
            className="flex h-14 w-87.5 max-w-full items-center justify-center rounded-7.5 bg-[#27AE60] px-7 font-body text-base leading-6 text-white transition-colors hover:bg-[#219653] active:translate-y-px"
          >
            Create Offer
          </button>
        </div>
      </div>
    </section>
  );
}