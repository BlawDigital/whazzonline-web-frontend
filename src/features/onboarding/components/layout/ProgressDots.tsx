type ProgressDotsProps = { active: number; count?: number };

export function ProgressDots({ active, count = 4 }: ProgressDotsProps) {
  return (
    <div
      aria-label={`Step ${active + 1} of ${count}`}
      className="flex items-center gap-1.5"
    >
      {Array.from({ length: count }).map((_, index) => (
        <span
          className={`block h-1.5 rounded-full transition-all ${
            index === active ? "w-5 bg-brand" : "w-1.5 bg-surface-muted"
          }`}
          key={index}
        />
      ))}
    </div>
  );
}
