import type { ReactNode } from "react";

type SocialAuthButtonProps = {
  icon: ReactNode;
  label: string;
  onClick: () => void;
};

export function SocialAuthButton({
  icon,
  label,
  onClick,
}: SocialAuthButtonProps) {
  return (
    <button
      className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-white px-5 text-[10px] text-ink shadow-[0_2px_12px_rgba(22,25,23,0.03)] transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      onClick={onClick}
      type="button"
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
