import type { CartTab } from "../types/checkout";

const tabs: Array<{ id: CartTab; label: string }> = [
  { id: "new", label: "New" },
  { id: "ongoing", label: "Ongoing" },
  { id: "completed", label: "Completed" },
];

export function CartTabs({
  active,
  counts,
  onChange,
}: {
  active: CartTab;
  counts: Record<CartTab, number>;
  onChange: (tab: CartTab) => void;
}) {
  return (
    <div
      className="flex gap-7 border-b border-[#e9e9e9] sm:gap-14"
      role="tablist"
      aria-label="Cart sections"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`relative pb-3 text-[14px] transition sm:text-[16px] ${active === tab.id ? "text-[#20ad65] font-[700]" : "text-[#545454] font-[500] hover:text-black"}`}
        >
          {tab.label} ({counts[tab.id]})
          {active === tab.id ? (
            <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#20ad65]" />
          ) : null}
        </button>
      ))}
    </div>
  );
}
