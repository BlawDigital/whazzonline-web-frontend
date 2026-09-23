import { useEffect } from "react";

import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { INTRO_STEPS } from "../constants/onboarding";
import { resetOnboarding, selectRole, setPhone, setStep } from "../store/onboardingSlice";
import { OnboardingShell } from "../components/layout/OnboardingShell";
import { AccountMethodPage } from "./AccountMethodPage";
import { IntroPage } from "./IntroPage";
import { PhoneEntryPage } from "./PhoneEntryPage";
import { ProfilePromptPage } from "./ProfilePromptPage";
import { RoleSelectionPage } from "./RoleSelectionPage";
import { VerificationPage } from "./VerificationPage";

export function OnboardingFlow() {
  const dispatch = useAppDispatch();
  const { phone, role, step } = useAppSelector((state) => state.onboarding);

  useEffect(() => {
    const requestedStep = new URLSearchParams(window.location.search).get("screen");
    if (requestedStep && /^\d$/.test(requestedStep)) dispatch(setStep(Number(requestedStep) - 1));
  }, [dispatch]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && step > 0) dispatch(setStep(step - 1));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dispatch, step]);

  const signIn = () => {
    window.dispatchEvent(new CustomEvent("whazzonline:sign-in-requested"));
    dispatch(setStep(4));
  };

  if (step <= 2) {
    return (
      <OnboardingShell progress={step}>
        <IntroPage
          index={step}
          onNext={() => dispatch(setStep(step + 1))}
          onSignIn={signIn}
          onSkip={() => dispatch(setStep(3))}
          step={INTRO_STEPS[step]}
        />
      </OnboardingShell>
    );
  }

  if (step === 3) {
    return (
      <OnboardingShell progress={3}>
        <RoleSelectionPage
          onContinue={() => dispatch(setStep(4))}
          onSelect={(value) => dispatch(selectRole(value))}
          onSignIn={signIn}
          selectedRole={role}
        />
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell compact showHeader={false}>
      {step === 4 ? (
        <AccountMethodPage
          onGuest={() => dispatch(setStep(7))}
          onPhone={() => dispatch(setStep(5))}
          onSignIn={signIn}
        />
      ) : null}
      {step === 5 ? (
        <PhoneEntryPage
          initialPhone={phone}
          onContinue={(value) => {
            dispatch(setPhone(value));
            dispatch(setStep(6));
          }}
          onSignIn={signIn}
        />
      ) : null}
      {step === 6 ? <VerificationPage onVerified={() => dispatch(setStep(7))} phone={phone} /> : null}
      {step === 7 ? <ProfilePromptPage onRestart={() => dispatch(resetOnboarding())} /> : null}
    </OnboardingShell>
  );
}
