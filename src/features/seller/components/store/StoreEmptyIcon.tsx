import { CircleOff, ShieldCheck } from "lucide-react";
export function StoreEmptyIcon({ kind }: { kind: string }) {
  if (kind === "About" || kind === "Review") {
    return (
      <svg
        width="100"
        height="100"
        viewBox="0 0 100 100"
        aria-hidden="true"
        className={
          kind === "Review"
            ? "store-review-empty-icon [transform:rotate(10deg)]"
            : undefined
        }
      >
        <rect x="8" y="4" width="84" height="92" rx="8" fill="currentColor" />
        <path
          d="M23 27h54M23 50h54M23 73h54"
          stroke="white"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (kind === "Offers") {
    return (
      <svg width="100" height="100" viewBox="0 0 100 100" aria-hidden="true">
        <path
          d="M50 34C23 34 17 19 25 12c12-10 25 7 25 22Zm0 0c27 0 33-15 25-22C63 2 50 19 50 34Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <rect
          x="11"
          y="34"
          width="78"
          height="22"
          rx="3"
          fill="none"
          stroke="currentColor"
          strokeWidth="7"
        />
        <rect x="15" y="57" width="70" height="39" rx="5" fill="currentColor" />
        <path d="M50 34v62" stroke="white" strokeWidth="7" />
      </svg>
    );
  }
  const Icon = kind === "Trustees" ? ShieldCheck : CircleOff;
  return <Icon size={100} strokeWidth={1.8} aria-hidden="true" />;
}
