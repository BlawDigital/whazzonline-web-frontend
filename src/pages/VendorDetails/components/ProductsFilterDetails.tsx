import { Check, ChevronDown, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const filterCategories = [
  "T-Shirts",
  "Accessories",
  "Footwears",
  "Trousers",
  "Hoodies & Sweatshirts",
  "Jackets & Shirts",
  "2 - Piece Sets",
];

export const sortOptions = [
  "Newest",
  "Oldest",
  "Price: Low to High",
  "Price: High to Low",
  "Top Rated",
  "Name: A - Z",
] as const;

export type SortOption = (typeof sortOptions)[number];

type Props = {
  selectedCategories: string[];
  onCategoriesChange: (next: string[]) => void;
  sort: SortOption;
  onSortChange: (next: SortOption) => void;
};

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex shrink-0 cursor-pointer items-center gap-3">
      <input
        checked={checked}
        className="peer sr-only"
        onChange={onChange}
        type="checkbox"
      />
      <span
        className={`flex h-[22px] w-[22px] items-center justify-center rounded-[3px] border transition peer-focus-visible:ring-2 peer-focus-visible:ring-green-200 ${
          checked
            ? "border-[#27AE60] bg-[#27AE60]"
            : "border-[#4A5565]/50 bg-white"
        }`}
      >
        {checked && (
          <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
        )}
      </span>
      <span className="whitespace-nowrap font-['Poppins'] text-base font-normal leading-[22px] text-[#4A5565]">
        {label}
      </span>
    </label>
  );
}

export function ProductFilterBar({
  selectedCategories,
  onCategoriesChange,
  sort,
  onSortChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  // close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!sortRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggleCategory = (category: string) =>
    onCategoriesChange(
      selectedCategories.includes(category)
        ? selectedCategories.filter((c) => c !== category)
        : [...selectedCategories, category],
    );

  return (
    <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      {/* Category checkboxes */}
      <div className="scrollbar-none flex min-w-0 items-center gap-x-8 gap-y-3 overflow-x-auto py-2.5 [&::-webkit-scrollbar]:hidden">
        <Checkbox
          checked={selectedCategories.length === 0}
          label="All"
          onChange={() => onCategoriesChange([])}
        />
        {filterCategories.map((category) => (
          <Checkbox
            checked={selectedCategories.includes(category)}
            key={category}
            label={category}
            onChange={() => toggleCategory(category)}
          />
        ))}
      </div>

      {/* Sort */}
      <div className="relative flex shrink-0 items-center gap-2" ref={sortRef}>
        <span className="font-['Poppins'] text-base leading-[22px] text-[#4A5565]">
          Sort by:
        </span>

        <button
          aria-expanded={open}
          aria-haspopup="listbox"
          className="flex h-10 w-[144px] items-center justify-between gap-[34px] rounded-lg border border-[#EAEAEA] bg-white px-4 py-2"
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <span className="truncate font-['Poppins'] text-base font-medium leading-[22px] text-[#1C1C1C]">
            {sort.split(":")[0]}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#4A5565] transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <div
            className="absolute right-0 top-full z-30 mt-2 w-[213px] rounded-lg border border-[#EAEAEA] bg-white px-5 py-6 shadow-[0_8px_24px_rgba(0,0,0,0.08)]"
            role="listbox"
          >
            <div className="flex items-center justify-between">
              <span className="font-['Poppins'] text-sm font-medium leading-[21px] text-[#0A0A0A]">
                Sort
              </span>
              <button
                aria-label="Close sort"
                onClick={() => setOpen(false)}
                type="button"
              >
                <X className="h-6 w-6 text-[#0A0A0A]" />
              </button>
            </div>

            <ul className="mt-6 flex flex-col gap-1">
              {sortOptions.map((option) => (
                <li key={option}>
                  <button
                    aria-selected={sort === option}
                    className={`flex w-full items-center border-b border-[#F3F3F3] p-[5px] text-left font-['Poppins'] text-sm leading-[26px] text-[#0A0A0A] transition hover:bg-[#EAEAEA]/30 ${
                      sort === option ? "bg-[#EAEAEA]/30" : ""
                    }`}
                    onClick={() => {
                      onSortChange(option);
                      setOpen(false);
                    }}
                    role="option"
                    type="button"
                  >
                    {option}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
