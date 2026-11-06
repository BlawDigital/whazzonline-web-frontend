import type { ReactNode } from "react";
export function StatusRing({
  count,
  viewed = [],
  children,
  className = "",
}: {
  count: number;
  viewed?: boolean[];
  children: ReactNode;
  className?: string;
}) {
  const total = Math.max(1, Math.floor(count));
  const step = 360 / total,
    arc = step - (total === 1 ? 0 : Math.min(7, step * 0.18));
  return (
    <span
      data-segments={count}
      className={`relative block shrink-0 rounded-full ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full -rotate-90 fill-none"
      >
        {Array.from({ length: total }, (_, index) => (
          <circle
            key={index}
            cx="50"
            cy="50"
            r="48"
            pathLength="360"
            stroke={viewed[index] ? "#9ca3af" : "#22b162"}
            strokeWidth="3"
            strokeDasharray={`${arc} ${360 - arc}`}
            strokeDashoffset={-index * step}
          />
        ))}
      </svg>
      <span className="absolute inset-[6px] block overflow-hidden rounded-full bg-white [&>img]:size-full [&>img]:rounded-full [&>img]:object-cover [&>video]:size-full [&>video]:rounded-full [&>video]:object-cover">
        {children}
      </span>
    </span>
  );
}
