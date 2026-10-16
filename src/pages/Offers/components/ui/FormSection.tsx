import type { ReactNode } from 'react';

interface Props {
  heading: string;
  children: ReactNode;
}

export function FormSection({ heading, children }: Props) {
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <h3 className="font-body text-xl font-medium leading-7.5 text-[#1C1C1C]">
        {heading}
      </h3>
      {children}
    </div>
  );
}