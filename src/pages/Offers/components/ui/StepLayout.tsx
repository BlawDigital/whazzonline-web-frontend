import type { ReactNode } from 'react';

interface Props {
  maxWidth?: 'sm' | 'lg';
  children: ReactNode;
}

const maxW = {
  sm: 'max-w-105',   // 420px — Step 1 (OfferTypeSelector)
  lg: 'max-w-185',   // 740px — Steps 2 & 3
} as const;

export function StepLayout({ maxWidth = 'sm', children }: Props) {
  return (
    <section
      className={`mx-auto flex w-full ${maxW[maxWidth]} flex-col items-center gap-10`}
    >
      {children}
    </section>
  );
}