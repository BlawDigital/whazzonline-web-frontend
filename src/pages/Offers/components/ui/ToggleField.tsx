import type { ReactNode } from 'react';
import { Toggle } from './Toggle';

interface Props {
  heading: string;
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  label: string;
  children: ReactNode;
}

export function ToggleField({
  heading,
  enabled,
  onToggle,
  label,
  children,
}: Props) {
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <div className="flex w-full items-center justify-between">
        <h3 className="font-body text-xl font-medium leading-7.5 text-[#1C1C1C]">
          {heading}
        </h3>
        <Toggle checked={enabled} onChange={onToggle} label={heading} />
      </div>

      <div className="flex w-full flex-col items-start gap-2">
        <span className="w-full font-body text-sm leading-5.25 text-[#1C1C1C]">
          {label}
        </span>
        <div
          className={`flex h-14 w-full items-center justify-between rounded-2.5 bg-[#F4F4F4] p-2.5 transition-opacity ${
            enabled ? 'opacity-100' : 'opacity-40'
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}