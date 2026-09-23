import { useEffect, useRef, useState } from "react";

import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { Button } from "../../../shared/components/Button";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { TextLink } from "../../../shared/components/TextLink";
import {
  useRegisterPhoneAccountMutation,
  useSendPhoneOtpMutation,
  useVerifyPhoneOtpMutation,
} from "../api/authApi";
import type { OnboardingRole } from "../types/onboarding";
import { maskPhone } from "../utils/phone";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 120;

type VerificationPageProps = {
  authMode: "signup" | "signin";
  phone: string;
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
  role,
  onVerified,
}: VerificationPageProps) {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [error, setError] = useState<string | null>(null);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const [verifyOtp, { isLoading }] = useVerifyPhoneOtpMutation();
  const [registerPhoneAccount, { isLoading: isRegistering }] =
    useRegisterPhoneAccountMutation();
  const [resendOtp, { isLoading: isResending }] = useSendPhoneOtpMutation();

  useEffect(() => {
    if (secondsLeft === 0) return;
    const timer = window.setInterval(
      () => setSecondsLeft((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const updateDigit = (index: number, value: string) => {
    const nextValue = value.replace(/\D/g, "").slice(-1);
    setDigits((current) =>
      current.map((digit, digitIndex) =>
        digitIndex === index ? nextValue : digit,
      ),
    );
    if (nextValue && index < OTP_LENGTH - 1) inputs.current[index + 1]?.focus();
  };

  const pasteCode = (value: string) => {
    const pasted = value.replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
    if (pasted.length < 2) return;
    setDigits(
      Array.from({ length: OTP_LENGTH }, (_, index) => pasted[index] ?? ""),
    );
    inputs.current[Math.min(pasted.length, OTP_LENGTH) - 1]?.focus();
  };

  const verify = async () => {
    try {
      const response = await verifyOtp({
        phone,
        code: digits.join(""),
      }).unwrap();
      if (!response.verified)
        throw new Error("That code could not be verified.");
      if (authMode === "signin") {
        if (!response.user || !response.accessToken) {
          throw new Error(
            "No account was found for this phone number. Please sign up first.",
          );
        }
      } else {
        if (response.user) {
          throw new Error(
            "An account with this phone number already exists. Please sign in instead.",
          );
        }
        if (!role)
          throw new Error(
            "Choose how you want to use Whazzonline before creating your account.",
          );
        await registerPhoneAccount({
          phone,
          registrationType: registrationTypes[role],
        }).unwrap();
      }
      onVerified();
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "That code is invalid or has expired.",
        ),
      );
    }
  };

  const resend = async () => {
    try {
      await resendOtp({ phone }).unwrap();
      setDigits(Array(OTP_LENGTH).fill(""));
      setSecondsLeft(RESEND_SECONDS);
      setError(null);
      inputs.current[0]?.focus();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to resend the code."));
    }
  };

  return (
    <div className="grid min-h-[100dvh] flex-1 place-items-center px-5 py-14 sm:min-h-[calc(100dvh-24px)]">
      <section className="w-full max-w-[420px] rounded-[18px] bg-white p-8 shadow-card sm:p-10">
        <h1 className="text-[21px] font-medium tracking-[-0.04em] text-ink">
          Enter your verification code.
        </h1>
        <p className="mt-2 text-[10px] leading-relaxed text-ink-muted">
          We sent a 6-digit code to {maskPhone(phone)}
          <br />
          It expires in {formatTime(secondsLeft)}.
        </p>

        <div
          className="mt-6 flex justify-center gap-2"
          onPaste={(event) => pasteCode(event.clipboardData.getData("text"))}
        >
          {digits.map((digit, index) => (
            <input
              aria-label={`Verification digit ${index + 1}`}
              className="h-11 w-10 rounded-md bg-surface-subtle text-center text-sm font-medium text-ink outline-none focus:ring-2 focus:ring-brand"
              inputMode="numeric"
              key={index}
              maxLength={1}
              onChange={(event) => updateDigit(index, event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Backspace" && !digits[index] && index > 0)
                  inputs.current[index - 1]?.focus();
              }}
              ref={(element) => {
                inputs.current[index] = element;
              }}
              value={digit}
            />
          ))}
        </div>

        <p className="mt-4 text-center text-[9px] text-ink-muted">
          Didn&apos;t get it?{" "}
          <TextLink
            disabled={secondsLeft > 0 || isResending}
            onClick={() => void resend()}
          >
            {secondsLeft > 0
              ? `Resend code in ${formatTime(secondsLeft)}`
              : "Resend code"}
          </TextLink>
        </p>
        <ErrorMessage message={error} />
        <Button
          className="mt-6"
          disabled={
            digits.some((digit) => !digit) || isLoading || isRegistering
          }
          onClick={() => void verify()}
        >
          {isLoading || isRegistering ? "Verifying..." : "Verify"}
        </Button>
      </section>
    </div>
  );
}
