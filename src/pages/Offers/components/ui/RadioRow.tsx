import type { ReactNode } from 'react';

interface Props {
  label: string;
  selected: boolean;
  onSelect: () => void;
  icon: ReactNode;
}

export function RadioRow({ label, selected, onSelect, icon }: Props) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex h-12.5 w-full items-center gap-3 rounded-2.5 px-5 py-2.5 transition-colors ${
        selected
          ? 'bg-[#F8F8F8]'
          : 'border border-[#F5F5F5] hover:bg-[#F8F8F8]/60'
      }`}
    >
      <span className="flex h-4 w-4 shrink-0 items-center justify-center">
        {icon}
      </span>
      <span className="font-body text-sm leading-[26px] text-[#0A0A0A]">
        {label}
      </span>
    </button>
  );
}