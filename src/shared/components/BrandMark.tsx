type BrandMarkProps = { className?: string };

export function BrandMark({ className = "" }: BrandMarkProps) {
  return (
    <span
      className={`text-[13px] font-semibold tracking-[-0.02em] text-ink ${className}`}
    >
      Whazzonline
    </span>
  );
}
