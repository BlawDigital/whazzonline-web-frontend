import type { ButtonHTMLAttributes, PropsWithChildren } from "react";

export function TextLink({
  children,
  className = "",
  ...props
}: PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>>) {
  return (
    <button
      className={`text-brand transition hover:text-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${className}`}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
}
