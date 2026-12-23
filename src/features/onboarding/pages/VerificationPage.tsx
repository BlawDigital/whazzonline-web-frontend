import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import {
  useRegisterMutation,
  useSendPhoneOtpMutation,
  useVerifyPhoneOtpMutation,
} from "../../../api/auth.api";
import { useAppDispatch } from "../../../app/hooks";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { Button } from "../../../shared/components/Button";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { TextLink } from "../../../shared/components/TextLink";
import { setCredentials } from "../../../store/authSlice";
import { OtpCodeInput } from "../components/auth/OtpCodeInput";
import type { OnboardingRole } from "../types/onboarding";
import { maskPhone } from "../utils/phone";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 120;

type VerificationPageProps = {
  authMode: "signup" | "signin";
  phone: string;
  password?: string;
  role: OnboardingRole | null;
  onVerified: () => void;
};

const registrationTypes = {
  buyer: "BUYER",
  seller: "SELLER",
  business: "BUSINESS",
} as const;

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function VerificationPage({
  authMode,
  phone,
  password,
  role,
  onVerified,
}: VerificationPageProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [error, setError] = useState<string | null>(null);

  const [verifyOtp, { isLoading }] = useVerifyPhoneOtpMutation();
  const [registerPhoneAccount, { isLoading: isRegistering }] =
    useRegisterMutation();
  const [resendOtp, { isLoading: isResending }] = useSendPhoneOtpMutation();

  useEffect(() => {
    if (secondsLeft === 0) return;

    const timer = window.setInterval(
      () => setSecondsLeft((value) => Math.max(0, value - 1)),
      1000,
    );

    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const verify = async () => {
    setError(null);

    try {
      const response = await verifyOtp({
        phone,
        code,
      }).unwrap();

      if (!response.verified) {
        setError("We could not verify that code. Check it and try again.");
        return;
      }

      if (authMode === "signin") {
        if (!response.user || !response.accessToken) {
          setError(
            "No account was found for this phone number. Please sign up first.",
          );
          return;
        }

        dispatch(setCredentials({ accessToken: response.accessToken }));

        if (
          response.user.registrationType === "SELLER" ||
          response.user.registrationType === "BUSINESS"
        ) {
          navigate(
            response.user.vendorSetupCompleted ? "/vendors" : "/seller/setup",
            { replace: true },
          );
          return;
        }
      } else {
        if (response.user) {
          setError(
            "An account with this phone number already exists. Please sign in instead.",
          );
          return;
        }

        if (!role) {
          setError(
            "Choose how you want to use Whazzonline before creating your account.",
          );
          return;
        }

        if (!password) {
          setError(
            "Your signup password is missing. Please go back and try again.",
          );
          return;
        }

        // Registration happens only after the phone OTP is verified.
        const registration = await registerPhoneAccount({
          phone,
          password,
          registrationType: registrationTypes[role],
        }).unwrap();

        dispatch(
          setCredentials({ accessToken: registration.accessToken }),
        );

        if (role !== "buyer") {
          navigate("/seller/setup", { replace: true });
          return;
        }
      }

      onVerified();
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "We could not verify that code. Check it and try again.",
        ),
      );
    }
  };

  const resend = async () => {
    try {
      await resendOtp({ phone }).unwrap();

      setCode("");
      setSecondsLeft(RESEND_SECONDS);
      setError(null);
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "We could not send a new code. Please try again.",
        ),
      );
    }
  };

  const busy = isLoading || isRegistering;

  return (
    <div className="grid min-h-dvh flex-1 place-items-center px-5 py-14 sm:min-h-[calc(100dvh-24px)]">
      <section className="w-full max-w-105 rounded-[18px] bg-white p-8 shadow-card sm:p-10">
        <h1 className="text-[21px] font-medium tracking-[-0.04em] text-ink">
          Enter your verification code.
        </h1>

        <p className="mt-2 text-[10px] leading-relaxed text-ink-muted">
          We sent a 6-digit code to {maskPhone(phone)}
          <br />
          It expires in {formatTime(secondsLeft)}.
        </p>

        <div className="mt-6">
          <OtpCodeInput
            length={OTP_LENGTH}
            onChange={setCode}
            value={code}
          />
        </div>

        <p className="mt-4 text-center text-[9px] text-ink-muted">
          Didn&apos;t get it?{" "}
          <TextLink
            disabled={secondsLeft > 0 || isResending || busy}
            onClick={() => void resend()}
          >
            {secondsLeft > 0
              ? `Resend code in ${formatTime(secondsLeft)}`
              : isResending
                ? "Sending code..."
                : "Resend code"}
          </TextLink>
        </p>

        <ErrorMessage message={error} />

        <Button
          className="mt-6"
          disabled={code.length !== OTP_LENGTH || busy || isResending}
          onClick={() => void verify()}
        >
          {busy ? (
            <LoadingSkeleton
              variant="inline"
              label={isRegistering ? "Creating account" : "Verifying code"}
            />
          ) : (
            "Verify"
          )}
        </Button>
      </section>
    </div>
  );
}