import { ChevronDown, Search, X } from "lucide-react";
import { useMemo, useState } from "react";

export function IssueSelect<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const visible = useMemo(
    () =>
      options.filter((option) =>
        option.toLowerCase().includes(query.toLowerCase()),
      ),
    [options, query],
  );
  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex h-12 w-full items-center rounded-lg bg-[#fafafa] px-4 text-left text-sm"
      >
        <span className={value ? "text-[#222]" : "text-[#aaa]"}>
          {value ?? label}
        </span>
        <ChevronDown className="ml-auto text-[#aaa]" size={16} />
      </button>
      {open ? (
        <div className="absolute right-0 top-14 z-30 w-full rounded-xl border border-[#e4e4e4] bg-white p-4 shadow-[0_18px_45px_rgba(0,0,0,0.12)] sm:w-[360px]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Choose issue</h3>
            <button
              type="button"
              aria-label="Close issue menu"
              onClick={() => setOpen(false)}
            >
              <X size={17} />
            </button>
          </div>
          <label className="relative mt-4 block">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999]"
              size={14}
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search issue"
              className="h-9 w-full rounded-lg bg-[#f6f6f6] pl-9 pr-3 text-xs outline-none focus:ring-2 focus:ring-green-100"
            />
          </label>
          <div className="mt-2" role="listbox">
            {visible.map((option) => (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={value === option}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                  setQuery("");
                }}
                className="block w-full border-b border-[#f0f0f0] px-1 py-3 text-left text-xs hover:text-[#20ad65]"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
