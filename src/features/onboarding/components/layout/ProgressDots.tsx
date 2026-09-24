type ProgressDotsProps = {
  active: number;
  count?: number;
};

export function ProgressDots({
  active,
  count = 4,
}: ProgressDotsProps) {
  return (
    <div
      aria-label={`Step ${active + 1} of ${count}`}
      className="flex items-center gap-[7px]"
    >
      {Array.from({ length: count }).map((_, index) => (
        <span
          key={index}
          className={`block shrink-0 transition-all duration-300 ${
            index === active
              ? "w-[28px] h-[8px] bg-brand"
              : "w-[8px] h-[8px] rounded-full bg-surface-muted"
          }`}
          style={
            index === active
              ? { borderRadius: "50%" }
              : undefined
          }
        />
      ))}
    </div>
  );
}