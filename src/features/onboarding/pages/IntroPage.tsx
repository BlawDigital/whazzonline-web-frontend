import { Button } from "../../../shared/components/Button";

import { TextLink } from "../../../shared/components/TextLink";

import type { IntroStep } from "../types/onboarding";

import { ChatShoppingVisual } from "../components/visuals/ChatShoppingVisual";

import { CommerceCollage } from "../components/visuals/CommerceCollage";

import { VerifiedSellerVisual } from "../components/visuals/VerifiedSellerVisual";

type IntroPageProps = {
  index: number;
  onNext: () => void;
  onSignIn: () => void;
  onSkip: () => void;
  step: IntroStep;
};

const visuals = {
  commerce: CommerceCollage,
  protected: VerifiedSellerVisual,
  "chat-commerce": ChatShoppingVisual,
};

export function IntroPage({
  index,
  onNext,
  onSignIn,
  onSkip,
  step,
}: IntroPageProps) {
  const Visual = visuals[step.id];

  return (
    <div className="flex min-h-dvh w-full translate-y-10 flex-col px-5 py-8 sm:px-8 sm:py-12 md:grid md:grid-cols-[minmax(280px,520px)_minmax(320px,520px)] md:items-center md:justify-center md:gap-12 lg:gap-20 lg:px-12">
      {/* Visual */}
      <div className="mx-auto flex w-full max-w-105 items-center justify-center md:max-w-130">
        <Visual />
      </div>

      {/* Content */}
      <div className="mx-auto mt-8 w-full max-w-130 pb-6 sm:mt-10 md:mt-0 md:max-w-130 md:pb-0">
        <h1 className="text-[32px] font-medium leading-[1.1] tracking-[-0.04em] text-ink sm:text-[38px] md:text-[40px]">
          {step.highlightedWord ? (
            <>
              <span className="text-brand">
                {step.highlightedWord}
              </span>{" "}
              {step.title}
            </>
          ) : (
            step.title
          )}
        </h1>

        <p className="mt-4 max-w-full text-base leading-7 text-ink-muted sm:text-lg sm:leading-8 md:max-w-125 md:text-[21px] md:leading-[1.65]">
          {step.description}
        </p>

        <Button
          className="mt-7 h-12 w-full sm:mt-8 sm:h-14 md:w-full"
          onClick={onNext}
        >
          {index === 0 ? "Get Started" : "Next"}
        </Button>

        {index === 0 ? (
          <p className="mt-4 text-center text-sm font-normal text-ink sm:text-base">
            Already have an account?{" "}
            <TextLink onClick={onSignIn}>
              Sign In
            </TextLink>
          </p>
        ) : (
          <TextLink
            className="mt-4 block w-full text-center text-sm text-ink sm:text-base"
            onClick={onSkip}
          >
            Skip
          </TextLink>
        )}
      </div>
    </div>
  );
}