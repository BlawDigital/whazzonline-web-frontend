import type { ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: string;
  width?: 'sm' | 'lg';
}

const widthClass = {
  sm: 'w-87.5',   // 350px
  lg: 'w-full',
} as const;

export function PrimaryButton({
  children,
  width = 'sm',
  className = '',
  ...props
}: Props) {
  return (
    <button
      type="button"
      {...props}
      className={`flex h-14 ${widthClass[width]} items-center justify-center rounded-7.5 bg-[#27AE60] px-7 font-body text-base leading-6 text-white transition-colors hover:bg-[#219653] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}