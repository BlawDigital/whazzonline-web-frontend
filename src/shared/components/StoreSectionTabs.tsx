import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

const sections = ["All Products", "Category", "About", "Trustees", "Map"];

export function StoreSectionTabs({
  active,
  onSelect,
  categoryLabel = "Category",
  categoryOptions,
  panelId,
  soft = false,
}: {
  active: string;
  onSelect: (section: string) => void;
  categoryLabel?: string;
  categoryOptions?: ReactNode;
  panelId: string;
  soft?: boolean;
}) {
  const menuId = useId();
  const menu = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [position, setPosition] = useState<{
    left: number;
    top?: number;
    bottom?: number;
  }>({ left: 16, top: 0 });

  useEffect(() => {
    const close = (event: Event) => {
      if (event.target instanceof Node && menu.current?.contains(event.target))
        return;
      if (menu.current?.matches(":popover-open")) menu.current.hidePopover();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, []);

  useEffect(() => {
    if (active !== "Category" && menu.current?.matches(":popover-open")) {
      menu.current.hidePopover();
    }
  }, [active]);

  return (
    <nav
      aria-label="Store sections"
      className="my-6 flex w-full flex-nowrap items-center gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {sections.map((section) => {
        const category = section === "Category" && !!categoryOptions;
        return (
          <button
            key={section}
            type="button"
            id={`store-tab-${section.replaceAll(" ", "-")}`}
            style={
              section === "Trustees"
                ? {
                    color: "#008eff",
                    backgroundColor: active === section ? "#dbeafe" : "#eff6ff",
                  }
                : undefined
            }
            aria-pressed={active === section}
            aria-controls={panelId}
            aria-expanded={category ? menuOpen : undefined}
            popoverTarget={category ? menuId : undefined}
            className={`inline-flex ${soft ? "h-[26px]" : "h-8"} shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-[18px] text-[13px] font-normal leading-5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27AE60] ${active === section ? (soft ? "bg-[#f2faf5] text-[#22b162]" : "bg-[#22B162] text-white") : "bg-[#F4F4F4] text-[#687181] hover:bg-gray-200"}`}
            onClick={(event) => {
              onSelect(section);
              if (!category) return;
              const rect = event.currentTarget.getBoundingClientRect();
              const width = Math.min(320, window.innerWidth - 32);
              const left = Math.max(
                16,
                Math.min(rect.left, window.innerWidth - width - 16),
              );
              setPosition(
                rect.bottom + 340 <= window.innerHeight
                  ? { left, top: rect.bottom + 8 }
                  : { left, bottom: window.innerHeight - rect.top + 8 },
              );
            }}
          >
            {section === "Category" ? categoryLabel : section}
            {category && <ChevronDown size={14} aria-hidden="true" />}
          </button>
        );
      })}
      {categoryOptions && (
        <div
          ref={menu}
          id={menuId}
          popover="auto"
          aria-label={`${categoryLabel} filters`}
          style={position}
          onToggle={(event) =>
            setMenuOpen((event.nativeEvent as ToggleEvent).newState === "open")
          }
          className="fixed inset-auto m-0 max-h-[min(320px,calc(100dvh-48px))] w-[min(320px,calc(100vw-32px))] overflow-auto rounded-xl border border-gray-200 bg-white p-[18px] font-body text-[13px] text-[#687181] shadow-lg [&_>_div]:flex-col [&_>_div]:items-start"
        >
          {categoryOptions}
        </div>
      )}
    </nav>
  );
}
