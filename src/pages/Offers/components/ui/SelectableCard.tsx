import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected: boolean;
  children: ReactNode;
  /** Size classes, e.g. "h-50 w-50" (offer type) or "h-107.25 w-full" (product) */
  sizeClass: string;
}

export function SelectableCard({
  selected,
  sizeClass,
  children,
  className = '',
  ...props
}: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      {...props}
      className={`relative flex ${sizeClass} shrink-0 flex-col items-start rounded-2.5 bg-white transition-all ${
        selected
          ? 'border border-[#27AE60] shadow-[5px_5px_37.5px_rgba(202,202,202,0.25)]'
          : 'border border-[#EAEAEA] hover:border-[#27AE60]/40'
      } ${className}`}
    >
      {children}
    </button>
  );
}