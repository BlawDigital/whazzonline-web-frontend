import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { INTRO_STEPS } from "../constants/onboarding";
import {
  resetOnboarding,
  selectRole,
  setAuthMode,
  setPhone,
  setStep,
} from "../store/onboardingSlice";
import { EmailVerificationPage } from "./EmailVerificationPage";
import { OnboardingShell } from "../components/layout/OnboardingShell";
import { AccountMethodPage } from "./AccountMethodPage";
import { AuthSuccessPage } from "./AuthSuccessPage";
import { EmailLoginPage } from "./EmailLoginPage";
import { EmailSignupPage } from "./EmailSignupPage";
import { IntroPage } from "./IntroPage";
import { PhoneEntryPage } from "./PhoneEntryPage";
import { ProfilePromptPage } from "./ProfilePromptPage";
import { RoleSelectionPage } from "./RoleSelectionPage";
import { SignInMethodPage } from "./SignInMethodPage";
import { VerificationPage } from "./VerificationPage";
import { PhonePasswordPage } from "./PhonePasswordPage";
import { useSendEmailOtpMutation, useSendPhoneOtpMutation, } from "../../../api/auth.api";
type OnboardingFlowProps = {
  entry?: "intro" | "signin" | "signup";
};



export function OnboardingFlow({ entry = "intro" }: OnboardingFlowProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [authMethod, setAuthMethod] = useState<"phone" | "email">(() =>
    new URLSearchParams(window.location.search).get("method") === "email"
      ? "email"
      : "phone",
  );

  const [sendPhoneOtp, { isLoading: isSendingPhoneOtp }] = useSendPhoneOtpMutation();

  const [sendEmailOtp] = useSendEmailOtpMutation();

  const [phonePassword, setPhonePassword] = useState("");
  const [phoneOtpError, setPhoneOtpError] = useState("");
  const [emailDraft, setEmailDraft] = useState({
    email: "",
    password: "",
  });

  const { authMode, phone, role, step } = useAppSelector(
    (state) => state.onboarding,
  );

  useEffect(() => {
    dispatch(resetOnboarding());

    if (entry === "signin") {
      dispatch(setAuthMode("signin"));
      dispatch(setStep(4));
      return;
    }

    if (entry === "signup") {
      const requestedRole = new URLSearchParams(location.search).get("role");
      const role =
        requestedRole === "buyer" ||
        requestedRole === "seller" ||
        requestedRole === "business"
          ? requestedRole
          : null;
      dispatch(setAuthMode("signup"));
      if (role) dispatch(selectRole(role));
      dispatch(setStep(role ? 4 : 3));
      return;
    }

    const search = new URLSearchParams(window.location.search);
    const requestedStep = search.get("screen");

    if (search.get("mode") === "signin") {
      dispatch(setAuthMode("signin"));
    }

    if (requestedStep && /^\d$/.test(requestedStep)) {
      dispatch(setStep(Number(requestedStep) - 1));
    }
  }, [dispatch, entry, location.search]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && step > 0) {
        dispatch(setStep(step - 1));
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [dispatch, step]);

  const signIn = () => {
    setAuthMethod("phone");
    setPhonePassword("");
    setPhoneOtpError("");

    dispatch(setAuthMode("signin"));
    dispatch(setPhone(""));
    dispatch(setStep(4));
  };

  const signUp = () => {
    setAuthMethod("phone");
    setPhonePassword("");
    setPhoneOtpError("");

    dispatch(resetOnboarding());
    dispatch(setAuthMode("signup"));
    dispatch(setStep(3));
  };

  const returnPath = (() => {
    const from = (
      location.state as {
        from?: {
          pathname?: string;
          search?: string;
        };
      } | null
    )?.from;

    return from?.pathname ? `${from.pathname}${from.search ?? ""}` : "/vendors";
  })();

  const enterExperience = (destination = "/vendors") => {
    dispatch(resetOnboarding());
    navigate(destination, { replace: true });
  };

  const requestPhoneVerificationCode = async (
    internationalPhone: string,
    password?: string,
  ) => {
    setPhoneOtpError("");

    if (!role) {
      setPhoneOtpError("Choose your account type before continuing.");
      return;
    }

    if (!password || password.length < 8) {
      setPhoneOtpError("Your password must contain at least 8 characters.");
      return;
    }

    try {
      await sendPhoneOtp({ phone: internationalPhone }).unwrap();

      // Keep the password temporarily until phone verification succeeds.
      setPhonePassword(password);

      dispatch(setPhone(internationalPhone));
      dispatch(setStep(6));
    } catch (requestError) {
      setPhoneOtpError(
        getApiErrorMessage(
          requestError,
          "We could not send your verification code. Please try again.",
        ),
      );
    }
  };
  const sendEmailVerificationCode = async (
    email: string,
    password: string,
  ): Promise<void> => {
    // Keep the credentials temporarily so registration can happen
    // after the OTP has been verified.
    setEmailDraft({ email, password });

    try {
      await sendEmailOtp({ email }).unwrap();
    } catch (requestError) {
      const message = getApiErrorMessage(
        requestError,
        "We could not send the verification code. Please try again.",
      );

      console.error("Email OTP request failed:", message);
      throw new Error(message, { cause: requestError });
    }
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
          allowEmail={role === "buyer"}
          onEmail={() => {
            setAuthMethod("email");
            dispatch(setStep(5));
          }}
          onGuest={() => enterExperience()}
          onPhone={() => {
            setAuthMethod("phone");
            dispatch(setStep(5));
          }}
          onSignIn={signIn}
        />
      ) : null}

      {step === 4 && authMode === "signin" ? (
        <SignInMethodPage
          onEmail={() => {
            setAuthMethod("email");
            dispatch(setStep(5));
          }}
          onGuest={() => enterExperience()}
          onPhone={() => {
            setAuthMethod("phone");
            dispatch(setStep(5));
          }}
          onSignUp={signUp}
        />
      ) : null}
      {step === 5 && authMethod === "phone" ? (
        <PhoneEntryPage
          initialPhone={phone}
          authMode={authMode}
          isLoading={isSendingPhoneOtp}
          error={phoneOtpError}
          onContinue={(value, password) => {
            if (authMode === "signup") {
              void requestPhoneVerificationCode(value, password);
              return;
            }

            dispatch(setPhone(value));
            dispatch(setStep(6));
          }}
          onSignIn={signIn}
        />
      ) : null}


      {step === 5 && authMethod === "email" && authMode === "signup" ? (
        <div className="flex w-full min-w-0 flex-1 justify-center">
          <EmailSignupPage
            onContinue={sendEmailVerificationCode}
            onSuccessContinue={() => dispatch(setStep(6))}
          />
        </div>
      ) : null}

      {step === 5 && authMethod === "email" && authMode === "signin" ? (
        <EmailLoginPage />
      ) : null}

      {step === 6 &&
      authMethod === "email" &&
      authMode === "signup" &&
      emailDraft.email ? (
        <EmailVerificationPage
          email={emailDraft.email}
          password={emailDraft.password}
          onVerified={() => dispatch(setStep(7))}
        />
      ) : null}

      {step === 6 &&
        authMethod === "phone" &&
        authMode === "signup" ? (
        <VerificationPage
          authMode="signup"
          phone={phone}
          password={phonePassword}
          role={role}
          onVerified={() => {
            setPhonePassword("");
            dispatch(setStep(7));
          }}
        />
      ) : null}

      {step === 6 &&
        authMethod === "phone" &&
        authMode === "signin" ? (
        <PhonePasswordPage
          phone={phone}
          onBack={() => dispatch(setStep(5))}
          onSuccess={() => dispatch(setStep(7))}
        />
      ) : null}

      {step === 7 && authMode === "signup" ? (
        <ProfilePromptPage
          onCompleteProfile={() => navigate("/profile/complete")}
          onSkip={() => enterExperience(returnPath)}
        />
      ) : null}

      {step === 7 && authMode === "signin" ? (
        <AuthSuccessPage onContinue={() => enterExperience(returnPath)} />
      ) : null}
    </OnboardingShell>
  );
}
