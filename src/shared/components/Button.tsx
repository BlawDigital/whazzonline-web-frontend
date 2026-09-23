import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "brand" | "secondary";
    fullWidth?: boolean;
  }
>;

const variants = {
  primary: "bg-ink text-white hover:bg-black",
  brand: "bg-brand text-white hover:bg-brand-dark",
  secondary: "bg-white text-ink hover:bg-surface-muted",
};

export function Button({
  children,
  className = "",
  fullWidth = true,
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex h-11 items-center justify-center rounded-full px-6 text-[11px] font-normal transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant]} ${fullWidth ? "w-full" : ""} ${className}`}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
