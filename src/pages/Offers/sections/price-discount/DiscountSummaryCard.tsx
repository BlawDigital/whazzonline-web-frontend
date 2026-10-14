import type { DiscountSummaryItem } from '../../types/marketplace';

interface Props {
  item: DiscountSummaryItem;
}

export function DiscountSummaryCard({ item }: Props) {
  const savings = item.originalPrice - item.finalPrice;
  const savingsPercent = Math.round((savings / item.originalPrice) * 100);

  return (
    <div className="flex w-full flex-col items-start gap-[11.79px]">
      {/* Frame 2147227775 — image */}
      <div className="relative h-65.75 w-full overflow-hidden rounded-6 bg-[#F8F8F8]">
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="absolute left-1/2 top-1/2 h-40.5 w-38.25 -translate-x-1/2 -translate-y-1/2 object-contain"
          />
        ) : (
          <div className="absolute left-1/2 top-1/2 h-40.5 w-38.25 -translate-x-1/2 -translate-y-1/2 rounded bg-[linear-gradient(135deg,#e8e8e8_0%,#d4d4d4_100%)]" />
        )}
      </div>

      {/* Frame 2147227800 — details */}
      <div className="flex w-full flex-col items-start gap-[16.33px]">
        <span className="font-body text-[10.88px] leading-4 text-[#444444]">
          {item.category}
        </span>

        <div className="flex w-full items-start justify-between gap-[30.84px]">
          <div className="flex w-63.25 flex-col gap-[3.63px]">
            <h4 className="w-full font-body text-[21.77px] font-bold leading-8.25 text-[#1C1C1C]">
              {item.name}
            </h4>
            <span className="font-body text-[14.51px] leading-5.5 text-[#444444]">
              Save {savingsPercent}% today
            </span>
          </div>
        </div>

        {/* Price row */}
        <div className="flex items-center gap-[18.14px]">
          <span className="font-body text-[18.14px] leading-5.5 text-[rgba(28,28,28,0.3)] line-through">
            ₦{item.originalPrice.toLocaleString()}
          </span>
          <span className="font-body text-[18.14px] leading-5.5 text-[#1C1C1C]">
            ₦{item.finalPrice.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}