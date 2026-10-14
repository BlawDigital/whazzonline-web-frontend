interface Props {
  title: string;
  subtitle: string;
  subtitleWidth?: string;
}

export function StepHeader({
  title,
  subtitle,
  subtitleWidth = 'w-87',
}: Props) {
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <h2 className="text-center font-body text-xl font-bold leading-none tracking-[-1px] text-[#1C1C1C]">
        {title}
      </h2>
      <p
        className={`${subtitleWidth} text-center font-body text-base leading-[150%] text-[rgba(84,84,84,0.8)]`}
      >
        {subtitle}
      </p>
    </div>
  );
}