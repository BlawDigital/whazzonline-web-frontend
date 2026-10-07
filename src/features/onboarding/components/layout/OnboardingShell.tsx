import type { PropsWithChildren } from "react";

import { BrandLogo } from "../../../../components/branding/BrandLogo";
import { ProgressDots } from "./ProgressDots";
import { BrandMark } from "../../../../shared/components/BrandMark";

type OnboardingShellProps = PropsWithChildren<{
  progress?: number;
  showHeader?: boolean;
  compact?: boolean;
}>;

export function OnboardingShell({
  children,
  compact = false,
  progress,
  showHeader = true,
}: OnboardingShellProps) {
  return (
    <main className="min-h-dvh p-0 sm:p-3">
      <section
        className={`relative mx-auto flex min-h-dvh max-w-app flex-col overflow-hidden bg-white sm:min-h-[calc(100dvh-24px)] sm:rounded-app ${
          compact ? "justify-center" : ""
        }`}
      >
        {showHeader ? (
          <header className="absolute inset-x-0 top-0 z-10 flex h-20 items-start justify-between px-7 pt-6 sm:px-12 sm:pt-7">
            <BrandMark />
            {typeof progress === "number" ? (
              <ProgressDots active={progress} />
            ) : null}
          </header>
        ) : null}
        {children}
      </section>
    </main>
  );
}
