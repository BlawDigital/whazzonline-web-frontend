type Variant = "cards" | "details" | "list" | "profile" | "inline";

/** Immediate feedback without adding any minimum loading delay. */
export function LoadingSkeleton({
  variant = "list",
  label = "Loading content",
  className = "",
}: {
  variant?: Variant;
  count?: number;
  label?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-label={label}
      className={`${variant === "inline" ? "inline-grid place-items-center align-middle" : "grid min-h-[min(60dvh,480px)] w-full place-items-center"} ${className}`}
    >
      <img
        src="/loading-logo.png"
        alt=""
        width="128"
        height="78"
        className={`${variant === "inline" ? "h-5 w-8" : "h-20 w-32"} block shrink-0 object-contain motion-safe:animate-pulse motion-reduce:animate-none`}
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
