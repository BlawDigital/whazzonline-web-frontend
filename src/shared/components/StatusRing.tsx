import type { ReactNode } from "react";
export function statusRingBackground(count: number) {
  const total = Math.max(1, Math.floor(count));
  if (total === 1) return "#22b162";
  const step = 360 / total,
    gap = Math.min(7, step * 0.18);
  return `conic-gradient(${Array.from({ length: total }, (_, index) => `#22b162 ${index * step}deg ${(index + 1) * step - gap}deg, transparent ${(index + 1) * step - gap}deg ${(index + 1) * step}deg`).join(",")})`;
}
export function StatusRing({
  count,
  children,
  className = "",
}: {
  count: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      data-segments={count}
      className={`relative block shrink-0 rounded-full p-[3px] ${className}`}
      style={{ background: statusRingBackground(count) }}
    >
      {children}
    </span>
  );
}
