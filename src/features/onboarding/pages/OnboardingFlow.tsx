import { useEffect } from "react";

import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { INTRO_STEPS } from "../constants/onboarding";
import {
  resetOnboarding,
  selectRole,
  setAuthMode,
  setPhone,
  setStep,
} from "../store/onboardingSlice";
import { OnboardingShell } from "../components/layout/OnboardingShell";
import { AccountMethodPage } from "./AccountMethodPage";
import { AuthSuccessPage } from "./AuthSuccessPage";
import { IntroPage } from "./IntroPage";
import { PhoneEntryPage } from "./PhoneEntryPage";
import { ProfilePromptPage } from "./ProfilePromptPage";
import { RoleSelectionPage } from "./RoleSelectionPage";
import { SignInMethodPage } from "./SignInMethodPage";
import { VerificationPage } from "./VerificationPage";

export function OnboardingFlow() {
  const dispatch = useAppDispatch();
  const { authMode, phone, role, step } = useAppSelector(
    (state) => state.onboarding,
  );

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    const requestedStep = search.get("screen");
    if (search.get("mode") === "signin") dispatch(setAuthMode("signin"));
    if (requestedStep && /^\d$/.test(requestedStep))
      dispatch(setStep(Number(requestedStep) - 1));
  }, [dispatch]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && step > 0) dispatch(setStep(step - 1));
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dispatch, step]);

  const signIn = () => {
    dispatch(setAuthMode("signin"));
    dispatch(setPhone(""));
    dispatch(setStep(4));
  };

  const signUp = () => {
    dispatch(resetOnboarding());
    dispatch(setAuthMode("signup"));
    dispatch(setStep(3));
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
          onContinue={() => {
            dispatch(setAuthMode("signup"));
            dispatch(setStep(4));
          }}
          onSelect={(value) => dispatch(selectRole(value))}
          onSignIn={signIn}
          selectedRole={role}
        />
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell compact showHeader={false}>
      {step === 4 && authMode === "signup" ? (
        <AccountMethodPage
          onGuest={() => dispatch(setStep(7))}
          onPhone={() => dispatch(setStep(5))}
          onSignIn={signIn}
        />
      ) : null}
      {step === 4 && authMode === "signin" ? (
        <SignInMethodPage
          onGuest={() => dispatch(setStep(7))}
          onPhone={() => dispatch(setStep(5))}
          onSignUp={signUp}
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
      {step === 6 ? (
        <VerificationPage
          authMode={authMode}
          onVerified={() => dispatch(setStep(7))}
          phone={phone}
          role={role}
        />
      ) : null}
      {step === 7 && authMode === "signup" ? (
        <ProfilePromptPage onRestart={() => dispatch(resetOnboarding())} />
      ) : null}
      {step === 7 && authMode === "signin" ? (
        <AuthSuccessPage onRestart={() => dispatch(resetOnboarding())} />
      ) : null}
    </OnboardingShell>
  );
}
