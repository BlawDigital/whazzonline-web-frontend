import type { ButtonHTMLAttributes } from "react";

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

export default function PillButton({
  label,
  className = "",
  ...props
}: PillButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={`box-border flex h-[62px] w-[243px] flex-none grow-0 items-center justify-center gap-[8.36px] self-stretch rounded-[40px] border border-solid border-[#EAEAEA] bg-[#F4F4F4] px-10 py-5 font-sans ${className}`}
    >
      <span className="whitespace-nowrap text-base font-medium leading-[22px] text-[rgba(28,28,28,0.3)]">
        {label}
      </span>
    </button>
  );
}
