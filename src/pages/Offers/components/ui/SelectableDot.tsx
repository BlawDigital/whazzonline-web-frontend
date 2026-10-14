interface Props {
  size?: 'sm' | 'md';
  className?: string;
}

const sizeMap = {
  sm: { outer: 'h-3.5 w-3.5', inner: 'h-2 w-2' },
  md: { outer: 'h-6 w-6',     inner: 'h-3 w-3' },
} as const;

export function SelectedDot({ size = 'sm', className = '' }: Props) {
  const { outer, inner } = sizeMap[size];
  return (
    <span
      className={`${outer} ${className} flex items-center justify-center rounded-full bg-[rgba(39,174,96,0.3)]`}
    >
      <span className={`block ${inner} rounded-full bg-[#27AE60]`} />
    </span>
  );
}