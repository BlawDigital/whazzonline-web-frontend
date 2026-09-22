import { useEffect, useRef, useState } from "react";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  useRegisterMutation,
  useSendEmailOtpMutation,
  useVerifyEmailOtpMutation,
} from "../../api/auth.api";

interface RegistrationState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  registrationType: "BUYER" | "SELLER" | "BUSINESS";
}

interface ApiError {
  data?: {
    message?: string | string[];
  };
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");

  if (!local || !domain) {
    return email;
  }

  if (local.length <= 2) {
    return `${local[0] ?? ""}***@${domain}`;
  }

  return `${local.slice(0, 3)}***@${domain}`;
}

export default function EmailRegistrationOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const state =
    location.state as RegistrationState | null;

  const [otp, setOtp] = useState<string[]>([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);

  const [secondsLeft, setSecondsLeft] =
    useState(120);

  const [error, setError] = useState("");

  const inputRefs = useRef<
    Array<HTMLInputElement | null>
  >([]);

  const [
    verifyEmailOtp,
    { isLoading: isVerifying },
  ] = useVerifyEmailOtpMutation();

  const [
    sendEmailOtp,
    { isLoading: isResending },
  ] = useSendEmailOtpMutation();

  const [
    register,
    { isLoading: isRegistering },
  ] = useRegisterMutation();

  /*
   * Make sure we actually have registration
   * information.
   */
  useEffect(() => {
    if (!state?.email || !state?.phone) {
      navigate("/auth/register/email", {
        replace: true,
      });
    }
  }, [state?.email, state?.phone, navigate]);

  /*
   * Start the 2-minute countdown.
   */
  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [secondsLeft]);

  if (!state?.email || !state?.phone) {
    return null;
  }

  const handleOtpChange = (
    index: number,
    value: string,
  ) => {
    const digits = value.replace(/\D/g, "");

    if (!digits) {
      const updatedOtp = [...otp];
      updatedOtp[index] = "";
      setOtp(updatedOtp);
      return;
    }

    const updatedOtp = [...otp];

    /*
     * Handle normal single-digit input.
     */
    updatedOtp[index] = digits[0];

    setOtp(updatedOtp);
    setError("");

    /*
     * Automatically move to the next box.
     */
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (
      event.key === "Backspace" &&
      !otp[index] &&
      index > 0
    ) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (
    event: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    event.preventDefault();

    const pastedCode = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);

    if (!pastedCode) {
      return;
    }

    const updatedOtp = [
      "",
      "",
      "",
      "",
      "",
      "",
    ];

    pastedCode
      .split("")
      .forEach((digit, index) => {
        updatedOtp[index] = digit;
      });

    setOtp(updatedOtp);
    setError("");

    const focusIndex = Math.min(
      pastedCode.length,
      5,
    );

    inputRefs.current[focusIndex]?.focus();
  };

  const handleVerify = async () => {
    const code = otp.join("");

    if (code.length !== 6) {
      setError(
        "Please enter the 6-digit verification code.",
      );
      return;
    }

    try {
      setError("");

      console.log(
        "Verifying email OTP:",
        state.email,
      );

      /*
       * FIRST:
       * Verify the email.
       */
      await verifyEmailOtp({
        email: state.email,
        code,
      }).unwrap();

      console.log(
        "Email verified successfully.",
      );

      /*
       * SECOND:
       * Only now create the account.
       */
      await register({
        firstName: state.firstName,
        lastName: state.lastName,
        email: state.email,
        password: state.password,
        phone: state.phone,
        registrationType:
          state.registrationType,
      }).unwrap();

      console.log(
        "Account created successfully.",
      );

      navigate("/vendors", {
        replace: true,
      });
    } catch (err: unknown) {
      console.error(
        "Email verification failed:",
        err,
      );

      const apiError = err as ApiError;

      const message = apiError.data?.message;

      if (Array.isArray(message)) {
        setError(message.join(", "));
      } else {
        setError(
          message ||
            "The verification code is invalid or has expired.",
        );
      }
    }
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || isResending) {
      return;
    }

    try {
      setError("");

      await sendEmailOtp({
        email: state.email,
      }).unwrap();

      setOtp([
        "",
        "",
        "",
        "",
        "",
        "",
      ]);

      setSecondsLeft(120);

      window.setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 50);
    } catch (err: unknown) {
      console.error(
        "Failed to resend email OTP:",
        err,
      );

      const apiError = err as ApiError;

      const message = apiError.data?.message;

      if (Array.isArray(message)) {
        setError(message.join(", "));
      } else {
        setError(
          message ||
            "We couldn't resend the verification code.",
        );
      }
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);

    const remainingSeconds = seconds % 60;

    return `${minutes}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  const isSubmitting =
    isVerifying || isRegistering;

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Enter your verification code
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            We sent a 6-digit code to{" "}
            <span className="font-medium text-gray-700">
              {maskEmail(state.email)}
            </span>
          </p>
        </div>

        <div className="mt-8 p-6">
          {/* OTP INPUT BOXES */}
          <div className="flex justify-center gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(element) => {
                  inputRefs.current[index] =
                    element;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                autoComplete={
                  index === 0
                    ? "one-time-code"
                    : "off"
                }
                onChange={(event) =>
                  handleOtpChange(
                    index,
                    event.target.value,
                  )
                }
                onKeyDown={(event) =>
                  handleKeyDown(index, event)
                }
                onPaste={handlePaste}
                className="
                  h-14
                  w-12
                  rounded-[10px]
                  bg-[#F5F5F5]
                  text-center
                  text-xl
                  font-semibold
                  text-gray-900
                  outline-none
                  transition
                  focus:ring-2
                  focus:ring-green-100
                "
              />
            ))}
          </div>

          {error && (
            <p className="mt-4 text-center text-sm text-red-500">
              {error}
            </p>
          )}

          <p className="mt-6 text-center text-sm text-gray-500">
            {secondsLeft > 0 ? (
              <>
                Code expires in{" "}
                <span className="font-medium text-gray-700">
                  {formatTime(secondsLeft)}
                </span>
              </>
            ) : (
              "Your verification code has expired."
            )}
          </p>

          <button
            type="button"
            onClick={handleResend}
            disabled={
              secondsLeft > 0 || isResending
            }
            className="
              mt-4
              w-full
              text-center
              text-sm
              font-medium
              text-gray-700
              hover:text-black
              disabled:cursor-not-allowed
              disabled:text-gray-300
            "
          >
            {isResending
              ? "Sending..."
              : secondsLeft > 0
                ? "Didn't get it? Resend code"
                : "Resend code"}
          </button>

          <button
            type="button"
            onClick={handleVerify}
            disabled={isSubmitting}
            className="
              mt-8
              flex
              h-12
              w-full
              items-center
              justify-center
              rounded-[50px]
              bg-black
              text-sm
              font-semibold
              text-white
              transition
              hover:bg-gray-800
              disabled:cursor-not-allowed
              disabled:bg-gray-300
            "
          >
            {isVerifying
              ? "Verifying..."
              : isRegistering
                ? "Creating account..."
                : "Verify"}
          </button>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="
              mt-6
              w-full
              text-center
              text-sm
              font-medium
              text-gray-500
              hover:text-gray-900
            "
          >
            Go back
          </button>
        </div>
      </div>
    </div>
  );
}