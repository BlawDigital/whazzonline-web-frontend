export function ChatShoppingVisual() {
  return (
    <div className="relative mx-auto grid aspect-square w-full max-w-[420px] place-items-center overflow-hidden rounded-full bg-surface-subtle">
      <div className="w-[56%] rotate-[8deg] rounded-[22px] bg-white p-5 shadow-card">
        <p className="mb-8 text-[9px] font-semibold">8:41</p>
        <img
          alt="Red trainers shared in a shopping chat"
          className="aspect-square w-full rounded-[12px] object-cover"
          src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=85"
        />
        <div className="ml-auto mt-3 max-w-[90%] rounded-[13px] rounded-br-[3px] bg-brand px-3 py-2 text-[7px] leading-relaxed text-white">
          Is this product available at the moment or it would be available on
          request?
          <span className="ml-1 opacity-75">20:40</span>
        </div>
        <div className="mt-2 w-fit rounded-[12px] rounded-bl-[3px] bg-surface-muted px-3 py-2 text-[7px] text-ink-muted">
          It&apos;s available at the moment
        </div>
      </div>
    </div>
  );
}
