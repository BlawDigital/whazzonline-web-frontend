import type { ButtonHTMLAttributes } from "react";

interface OutlineButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
}

export default function OutlineButton({
  label,
  className = "",
  ...props
}: OutlineButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={`box-border flex h-[62px] w-[174px] flex-none grow-0 items-center justify-center gap-[8.36px] rounded-[40px] border border-solid border-[#EAEAEA] bg-white px-10 py-5 font-sans ${className}`}
    >
      <span className="whitespace-nowrap text-base font-medium leading-[22px] text-[#1C1C1C]">
        {label}
      </span>
    </button>
  );
}
