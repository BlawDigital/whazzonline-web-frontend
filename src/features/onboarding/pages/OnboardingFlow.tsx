// import { useEffect, useState } from "react";
// import { useLocation, useNavigate } from "react-router-dom";

// import { useAppDispatch, useAppSelector } from "../../../app/hooks";
// import { INTRO_STEPS } from "../constants/onboarding";
// import {
//   resetOnboarding,
//   selectRole,
//   setAuthMode,
//   setPhone,
//   setStep,
// } from "../store/onboardingSlice";
// import { OnboardingShell } from "../components/layout/OnboardingShell";
// import { AccountMethodPage } from "./AccountMethodPage";
// import { AuthSuccessPage } from "./AuthSuccessPage";
// import { EmailLoginPage } from "./EmailLoginPage";
// import { EmailSignupPage } from "./EmailSignupPage";
// import { EmailVerificationPage } from "./EmailVerificationPage";
// import { IntroPage } from "./IntroPage";
// import { PhoneEntryPage } from "./PhoneEntryPage";
// import { ProfilePromptPage } from "./ProfilePromptPage";
// import { RoleSelectionPage } from "./RoleSelectionPage";
// import { SignInMethodPage } from "./SignInMethodPage";
// import { VerificationPage } from "./VerificationPage";

// type OnboardingFlowProps = {
//   entry?: "intro" | "signin" | "signup";
// };

// export function OnboardingFlow({ entry = "intro" }: OnboardingFlowProps) {
//   const dispatch = useAppDispatch();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [authMethod, setAuthMethod] = useState<"phone" | "email">(() =>
//     new URLSearchParams(window.location.search).get("method") === "email"
//       ? "email"
//       : "phone",
//   );
//   const [emailDraft, setEmailDraft] = useState({ email: "", password: "" });
//   const { authMode, phone, role, step } = useAppSelector(
//     (state) => state.onboarding,
//   );

//   useEffect(() => {
//     if (authMode !== "signin" || step !== 4) return;
//     const base = import.meta.env.VITE_API_URL?.replace(/\/$/, "");
//     if (base) void fetch(`${base}/buyer/marketplace`).catch(() => {});
//   }, [authMode, step]);

//   useEffect(() => {
//     dispatch(resetOnboarding());
//     if (entry === "signin") {
//       dispatch(setAuthMode("signin"));
//       dispatch(setStep(4));
//       return;
//     }
//     if (entry === "signup") {
//       dispatch(setAuthMode("signup"));
//       dispatch(setStep(3));
//       return;
//     }

//     const search = new URLSearchParams(window.location.search);
//     const requestedStep = search.get("screen");
//     if (search.get("mode") === "signin") dispatch(setAuthMode("signin"));
//     if (requestedStep && /^\d$/.test(requestedStep))
//       dispatch(setStep(Number(requestedStep) - 1));
//   }, [dispatch, entry]);

//   useEffect(() => {
//     const onKeyDown = (event: KeyboardEvent) => {
//       if (event.key === "Escape" && step > 0) dispatch(setStep(step - 1));
//     };
//     window.addEventListener("keydown", onKeyDown);
//     return () => window.removeEventListener("keydown", onKeyDown);
//   }, [dispatch, step]);

//   const signIn = () => {
//     setAuthMethod("phone");
//     setEmailDraft({ email: "", password: "" });
//     dispatch(setAuthMode("signin"));
//     dispatch(setPhone(""));
//     dispatch(setStep(4));
//   };

//   const signUp = () => {
//     setAuthMethod("phone");
//     setEmailDraft({ email: "", password: "" });
//     dispatch(resetOnboarding());
//     dispatch(setAuthMode("signup"));
//     dispatch(setStep(3));
//   };

//   const returnPath = (() => {
//     const from = (
//       location.state as { from?: { pathname?: string; search?: string } } | null
//     )?.from;
//     return from?.pathname ? `${from.pathname}${from.search ?? ""}` : "/vendors";
//   })();

//   const enterExperience = (destination = "/vendors") => {
//     dispatch(resetOnboarding());
//     navigate(destination, { replace: true });
//   };

//   if (step <= 2) {
//     return (
//       <OnboardingShell progress={step}>
//         <IntroPage
//           index={step}
//           onNext={() => dispatch(setStep(step + 1))}
//           onSignIn={signIn}
//           onSkip={() => dispatch(setStep(3))}
//           step={INTRO_STEPS[step]}
//         />
//       </OnboardingShell>
//     );
//   }

//   if (step === 3) {
//     return (
//       <OnboardingShell progress={3}>
//         <RoleSelectionPage
//           onContinue={() => {
//             dispatch(setAuthMode("signup"));
//             dispatch(setStep(4));
//           }}
//           onSelect={(value) => dispatch(selectRole(value))}
//           onSignIn={signIn}
//           selectedRole={role}
//         />
//       </OnboardingShell>
//     );
//   }

//   return (
//     <OnboardingShell compact showHeader={false}>
//       {step === 4 && authMode === "signup" ? (
//         <AccountMethodPage
//           allowEmail={role === "buyer"}
//           onEmail={() => {
//             setAuthMethod("email");
//             dispatch(setStep(5));
//           }}
//           onGuest={() => enterExperience()}
//           onPhone={() => {
//             setAuthMethod("phone");
//             dispatch(setStep(5));
//           }}
//           onSignIn={signIn}
//         />
//       ) : null}
//       {step === 4 && authMode === "signin" ? (
//         <SignInMethodPage
//           onEmail={() => {
//             setAuthMethod("email");
//             dispatch(setStep(5));
//           }}
//           onGuest={() => enterExperience()}
//           onPhone={() => {
//             setAuthMethod("phone");
//             dispatch(setStep(5));
//           }}
//           onSignUp={signUp}
//         />
//       ) : null}
//       {step === 5 && authMethod === "phone" ? (
//         <PhoneEntryPage
//           initialPhone={phone}
//           onContinue={(value) => {
//             dispatch(setPhone(value));
//             dispatch(setStep(6));
//           }}
//           onSignIn={signIn}
//         />
//       ) : null}
//       {step === 5 && authMethod === "email" && authMode === "signup" ? (
//         <EmailSignupPage
//           onContinue={(email, password) => {
//             setEmailDraft({ email, password });
//             dispatch(setStep(6));
//           }}
//         />
//       ) : null}
//       {step === 5 && authMethod === "email" && authMode === "signin" ? (
//         <EmailLoginPage />
//       ) : null}
//       {step === 6 && authMethod === "phone" ? (
//         <VerificationPage
//           authMode={authMode}
//           onVerified={() => dispatch(setStep(7))}
//           phone={phone}
//           role={role}
//         />
//       ) : null}
//       {step === 6 && authMethod === "email" && authMode === "signup" ? (
//         <EmailVerificationPage
//           email={emailDraft.email}
//           onVerified={() => dispatch(setStep(7))}
//           password={emailDraft.password}
//         />
//       ) : null}
//       {step === 7 && authMode === "signup" ? (
//         <ProfilePromptPage
//           onCompleteProfile={() => navigate("/profile/complete")}
//           onSkip={() => enterExperience(returnPath)}
//         />
//       ) : null}
//       {step === 7 && authMode === "signin" ? (
//         <AuthSuccessPage onContinue={() => enterExperience(returnPath)} />
//       ) : null}
//     </OnboardingShell>
//   );
// }

import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { useRegisterMutation } from "../../../api/auth.api";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { setCredentials } from "../../../store/authSlice";
import { accountDestination } from "../authDestination";
import type { RegisterResponse } from "../../../types/auth/auth";
// import { PhonePasswordPage } from "./PhonePasswordPage";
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
import { EmailLoginPage } from "./EmailLoginPage";
import { EmailSignupPage } from "./EmailSignupPage";
import { IntroPage } from "./IntroPage";
import { PhoneEntryPage } from "./PhoneEntryPage";
import { ProfilePromptPage } from "./ProfilePromptPage";
import { RoleSelectionPage } from "./RoleSelectionPage";
import { SignInMethodPage } from "./SignInMethodPage";
// import { VerificationPage } from "./VerificationPage";
import { PhonePasswordPage } from "./PhonePasswordPage";

type OnboardingFlowProps = {
  entry?: "intro" | "signin" | "signup";
};

const registrationTypes = {
  buyer: "BUYER",
  seller: "SELLER",
  business: "BUSINESS",
} as const;

export function OnboardingFlow({ entry = "intro" }: OnboardingFlowProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [registerAccount, { isLoading: isRegistering }] = useRegisterMutation();

  const [authMethod, setAuthMethod] = useState<"phone" | "email">(() =>
    new URLSearchParams(window.location.search).get("method") === "email"
      ? "email"
      : "phone",
  );
  const [pendingRegistration, setPendingRegistration] =
    useState<RegisterResponse | null>(null);
  const [registrationError, setRegistrationError] = useState("");

  const { authMode, phone, role, step } = useAppSelector(
    (state) => state.onboarding,
  );

  useEffect(() => {
    if (authMode !== "signin" || step !== 4) return;

    const base = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

    if (base) {
      void fetch(`${base}/buyer/marketplace`).catch(() => { });
    }
  }, [authMode, step]);

  useEffect(() => {
    dispatch(resetOnboarding());

    if (entry === "signin") {
      dispatch(setAuthMode("signin"));
      dispatch(setStep(4));
      return;
    }

    if (entry === "signup") {
      dispatch(setAuthMode("signup"));
      dispatch(setStep(3));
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
  }, [dispatch, entry]);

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
    dispatch(setAuthMode("signin"));
    dispatch(setPhone(""));
    dispatch(setStep(4));
  };

  const signUp = () => {
    setAuthMethod("phone");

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

  const registerPhoneAccount = async (
    internationalPhone: string,
    password: string,
  ) => {
    setRegistrationError("");
    if (!role) {
      setRegistrationError("Choose your account type before continuing.");
      return;
    }

    try {
      const registration = await registerAccount({
        phone: internationalPhone,
        password,
        registrationType: registrationTypes[role],
      }).unwrap();

      dispatch(
        setCredentials({
          accessToken: registration.accessToken,
        }),
      );

      navigate(accountDestination(registration.user, { registration: true }), {
        replace: true,
      });
    } catch (requestError) {
      setRegistrationError(
        getApiErrorMessage(
          requestError,
          "We could not create your account. Please try again.",
        ),
      );
    }
  };

  const registerEmailAccount = async (
    email: string,
    password: string,
  ): Promise<void> => {
    try {
      const registration = await registerAccount({
        email,
        password,
        registrationType: "BUYER",
      }).unwrap();

      // Keep the credentials pending until the user acknowledges success.
      setPendingRegistration(registration);
    } catch (requestError) {
      const message = getApiErrorMessage(
        requestError,
        "We could not create your account. Please try again.",
      );

      console.error("Email registration failed:", message);

      // Pass the failure back to EmailSignupPage.
      throw new Error(message, { cause: requestError });
    }
  };

  const completeEmailRegistration = () => {
    if (!pendingRegistration) return;

    dispatch(
      setCredentials({
        accessToken: pendingRegistration.accessToken,
      }),
    );

    navigate(
      accountDestination(pendingRegistration.user, { registration: true }),
      { replace: true },
    );
    setPendingRegistration(null);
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

      {/* {step === 5 && authMethod === "phone" ? (
        <PhoneEntryPage
          initialPhone={phone}
          sendOtp={authMode === "signin"}
          onContinue={(value) => {
            dispatch(setPhone(value));

            if (authMode === "signup") {
              void registerPhoneAccount(value);
              return;
            }

            dispatch(setStep(6));
          }}
          onSignIn={signIn}
        />
      ) : null} */}
      {step === 5 && authMethod === "phone" ? (
        <PhoneEntryPage
          initialPhone={phone}
          authMode={authMode}
          isLoading={isRegistering}
          error={registrationError}
          onContinue={(value, password) => {
            dispatch(setPhone(value));

            if (authMode === "signup") {
              if (!password) return;

              void registerPhoneAccount(value, password);
              return;
            }

            dispatch(setStep(6));
          }}
          onSignIn={signIn}
        />
      ) : null}

      {step === 5 && authMethod === "email" && authMode === "signup" ? (
        <div className="flex w-full min-w-0 flex-1 justify-center">
          <EmailSignupPage
            onContinue={registerEmailAccount}
            onSuccessContinue={completeEmailRegistration}
          />
        </div>
      ) : null}

      {step === 5 && authMethod === "email" && authMode === "signin" ? (
        <EmailLoginPage />
      ) : null}

      {/* {step === 6 && authMethod === "phone" && authMode === "signin" ? (
        <VerificationPage
          authMode={authMode}
          onVerified={() => dispatch(setStep(7))}
          phone={phone}
          role={role}
        />
      ) : null} */}
      {step === 6 && authMethod === "phone" && authMode === "signin" ? (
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

      {isRegistering ? (
        <div className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-black/10">
          <div className="rounded-xl bg-white px-6 py-4 shadow-card">
            <p className="text-sm text-ink">Creating your account...</p>
          </div>
        </div>
      ) : null}
    </OnboardingShell>
  );
}
