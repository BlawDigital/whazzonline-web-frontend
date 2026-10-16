import type { ReactNode } from 'react';

interface Props {
  label: string;
  children: ReactNode;
}

export function DisabledField({ label, children }: Props) {
  return (
    <div className="flex w-full flex-col items-start gap-2">
      <span className="w-full font-body text-sm leading-5.25 text-[#1C1C1C]">
        {label}
      </span>
      <div className="flex h-14 w-full items-center justify-between rounded-2.5 bg-[#F4F4F4] p-2.5 opacity-40">
        {children}
      </div>
    </div>
  );
}