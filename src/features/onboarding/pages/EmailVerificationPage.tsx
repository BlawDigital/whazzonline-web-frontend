import { useEffect, useState } from "react";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";

import {
  useRegisterMutation,
  useSendEmailOtpMutation,
  useVerifyEmailOtpMutation,
} from "../../../api/auth.api";
import { useAppDispatch } from "../../../app/hooks";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { Button } from "../../../shared/components/Button";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { TextLink } from "../../../shared/components/TextLink";
import { setCredentials } from "../../../store/authSlice";
import { OtpCodeInput } from "../components/auth/OtpCodeInput";

const RESEND_SECONDS = 120;

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  return `${local.slice(0, 2)}${"*".repeat(Math.max(3, local.length - 2))}@${domain}`;
}

type EmailVerificationPageProps = {
  email: string;
  onVerified: () => void;
  password: string;
};

export function EmailVerificationPage({
  email,
  onVerified,
  password,
}: EmailVerificationPageProps) {
  const dispatch = useAppDispatch();
  const [code, setCode] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [error, setError] = useState<string | null>(null);
  const [verifyEmailOtp, { isLoading: isVerifying }] =
    useVerifyEmailOtpMutation();
  const [registerEmailAccount, { isLoading: isRegistering }] =
    useRegisterMutation();
  const [resendEmailOtp, { isLoading: isResending }] =
    useSendEmailOtpMutation();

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
      const verification = await verifyEmailOtp({ email, code }).unwrap();
      if (!verification.verified) {
        setError("We could not verify that code. Check it and try again.");
        return;
      }
      const registration = await registerEmailAccount({
        email,
        password,
        registrationType: "BUYER",
      }).unwrap();
      dispatch(setCredentials({ accessToken: registration.accessToken }));
      onVerified();
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "We could not verify your email. Check the code and try again.",
        ),
      );
    }
  };

  const resend = async () => {
    setError(null);
    try {
      await resendEmailOtp({ email }).unwrap();
      setCode("");
      setSecondsLeft(RESEND_SECONDS);
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "We could not send a new code. Please try again.",
        ),
      );
    }
  };

  return (
    <div className="grid min-h-[100dvh] flex-1 place-items-center px-5 py-14 sm:min-h-[calc(100dvh-24px)]">
      <section className="w-full max-w-[420px] rounded-[18px] bg-white p-8 shadow-card sm:p-10">
        <h1 className="text-[21px] font-medium tracking-[-0.04em] text-ink">
          Verify your email address.
        </h1>
        <p className="mt-2 text-[10px] leading-relaxed text-ink-muted">
          We sent a 6-digit code to {maskEmail(email)}
          <br />
          It expires in {formatTime(secondsLeft)}.
        </p>

        <div className="mt-6">
          <OtpCodeInput onChange={setCode} value={code} />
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
          disabled={code.length !== 6 || isVerifying || isRegistering}
          onClick={() => void verify()}
        >
          {isVerifying || isRegistering ? (
            <LoadingSkeleton variant="inline" label="Verifying code" />
          ) : (
            "Verify"
          )}
        </Button>
      </section>
    </div>
  );
}
