export function ChatShoppingVisual() {
  return (
    <div className="relative mx-auto grid aspect-square w-full max-w-[420px] place-items-center overflow-hidden rounded-full bg-surface-subtle">
      <div className="w-[52%] rotate-[8deg] rounded-[22px] bg-white p-5 shadow-card">
        {/* Product image */}
        <div className="overflow-hidden rounded-[10px] bg-white">
          <img
            alt="Red trainers shared in a shopping chat"
            className="block aspect-square w-full object-contain"
            src="https://res.cloudinary.com/sqnopokt/image/upload/v1790246647/Product_photo_1_vsnlsy.png"
          />
        </div>

        {/* User message */}
        <div className="ml-auto mt-3 max-w-[90%] rounded-[13px] rounded-br-[3px] bg-brand px-3 py-2 text-[7px] leading-relaxed text-white">
          <p>
            Is this product available at the moment or it would be available on
            request?
          </p>

          <div className="text-right text-[5px] font-normal text-[#FFFFFF80]">
            20:40
          </div>
        </div>

        {/* Seller message */}
        <div className="mt-2 ml-auto w-fit max-w-[90%] rounded-[12px] rounded-bl-[3px] bg-surface-muted px-3 py-2 text-[7px] text-ink-muted">
          <p>It&apos;s available at the moment</p>

          <div className="text-right text-[5px] font-semibold text-[#545454CC]">
            8:41
          </div>
        </div>
      </div>
    </div>
  );
}
