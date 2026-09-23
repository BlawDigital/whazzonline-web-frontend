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
    <div className="grid min-h-[100dvh] flex-1 items-center gap-10 px-7 pb-10 pt-28 sm:min-h-[calc(100dvh-24px)] sm:grid-cols-[minmax(280px,520px)_minmax(280px,430px)] sm:justify-center sm:gap-[8vw] sm:px-[7vw] sm:pb-16 sm:pt-24">
      <div className="mx-auto w-full max-w-[440px]">
        <Visual />
      </div>

      <div className="mx-auto w-full max-w-[420px] pb-8 sm:pb-0">
        <h1 className="max-w-[390px] text-[28px] font-medium leading-[1.08] tracking-[-0.04em] text-ink sm:text-[32px]">
          {step.highlightedWord ? (
            <>
              <span className="text-brand">{step.highlightedWord}</span>{" "}
              {step.title}
            </>
          ) : (
            step.title
          )}
        </h1>
        <p className="mt-4 max-w-[340px] text-[13px] leading-[1.65] text-ink-muted">
          {step.description}
        </p>

        <Button className="mt-8" onClick={onNext}>
          {index === 0 ? "Get Started" : "Next"}
        </Button>

        {index === 0 ? (
          <p className="mt-4 text-center text-[10px] text-ink">
            Already have an account?{" "}
            <TextLink onClick={onSignIn}>Sign In</TextLink>
          </p>
        ) : (
          <TextLink
            className="mt-4 block w-full text-center text-[10px] text-ink"
            onClick={onSkip}
          >
            Skip
          </TextLink>
        )}
      </div>
    </div>
  );
}
