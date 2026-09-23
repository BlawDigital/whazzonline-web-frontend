import { useState } from "react";

import { Button } from "../../../shared/components/Button";
import { TextLink } from "../../../shared/components/TextLink";

type ProfilePromptPageProps = { onRestart: () => void };

export function ProfilePromptPage({ onRestart }: ProfilePromptPageProps) {
  const [finished, setFinished] = useState(false);

  const finish = (path: "profile" | "skip") => {
    localStorage.setItem("whazzonline_onboarding_next", path);
    setFinished(true);
  };

  return (
    <div className="grid min-h-[100dvh] flex-1 place-items-center px-5 py-14 sm:min-h-[calc(100dvh-24px)]">
      <section className="grid w-full max-w-[670px] overflow-hidden rounded-[18px] bg-white shadow-card sm:grid-cols-[1fr_1.05fr]">
        <div className="min-h-[240px] bg-brand-soft">
          <img
            alt="Happy shopper carrying shopping bags"
            className="h-full w-full object-cover"
            src="https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&w=700&q=85"
          />
        </div>
        <div className="flex flex-col justify-center p-8 sm:p-10">
          {finished ? (
            <>
              <h1 className="text-[22px] font-medium leading-none tracking-[-0.04em] text-ink">
                You&apos;re all set.
              </h1>
              <p className="mt-3 text-[10px] leading-relaxed text-ink-muted">
                Your choice has been saved and the main experience can take over
                from here.
              </p>
              <Button className="mt-6" onClick={onRestart}>
                Return to start
              </Button>
            </>
          ) : (
            <>
              <h1 className="text-[22px] font-medium leading-none tracking-[-0.04em] text-ink">
                Complete your profile.
              </h1>
              <p className="mt-3 text-[10px] leading-relaxed text-ink-muted">
                Tell us a little about yourself in 4 steps so we can personalise
                your experience.
              </p>
              <Button className="mt-6" onClick={() => finish("profile")}>
                Complete profile
              </Button>
              <TextLink
                className="mt-4 text-center text-[9px] text-ink"
                onClick={() => finish("skip")}
              >
                Skip for now
              </TextLink>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
