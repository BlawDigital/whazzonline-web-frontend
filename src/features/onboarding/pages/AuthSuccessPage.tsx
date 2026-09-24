import { CircleCheck } from "lucide-react";

import { Button } from "../../../shared/components/Button";

export function AuthSuccessPage({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="grid min-h-[100dvh] flex-1 place-items-center px-5 py-14 sm:min-h-[calc(100dvh-24px)]">
      <section className="w-full max-w-[410px] rounded-[18px] bg-white p-10 text-center shadow-card">
        <CircleCheck
          className="mx-auto h-12 w-12 text-brand"
          strokeWidth={1.6}
        />
        <h1 className="mt-5 text-[22px] font-medium tracking-[-0.04em] text-ink">
          Welcome back.
        </h1>
        <p className="mt-2 text-[10px] leading-relaxed text-ink-muted">
          You are signed in and ready to continue to Whazzonline.
        </p>
        <Button className="mt-6" onClick={onRestart}>
          Continue
        </Button>
      </section>
    </div>
  );
}
