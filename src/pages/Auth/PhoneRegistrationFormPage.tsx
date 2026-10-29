import { useEffect, useRef, useState } from "react";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useSendPhoneOtpMutation,
  useVerifyPhoneOtpMutation,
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
function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) {
    return phone;
  }
  const lastFour = digits.slice(-4);
  return `••••••${lastFour}`;
}
export default function PhoneRegistrationOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as RegistrationState | null;
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [error, setError] = useState("");
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [verifyPhoneOtp, { isLoading: isVerifying }] =
    useVerifyPhoneOtpMutation();
  const [sendPhoneOtp, { isLoading: isResending }] = useSendPhoneOtpMutation();
  /*
   * Make sure the user arrived here with
   * the complete registration information.
   */
  useEffect(() => {
    if (
      !state?.firstName ||
      !state?.lastName ||
      !state?.email ||
      !state?.phone ||
      !state?.password ||
      !state?.registrationType
    ) {
      navigate("/auth/register/email", {
        replace: true,
      });
    }
  }, [
    state?.firstName,
    state?.lastName,
    state?.email,
    state?.phone,
    state?.password,
    state?.registrationType,
    navigate,
  ]);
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
  /*
   * Don't render the page if registration
   * information is missing.
   */
  if (
    !state?.firstName ||
    !state?.lastName ||
    !state?.email ||
    !state?.phone ||
    !state?.password ||
    !state?.registrationType
  ) {
    return null;
  }
  const handleOtpChange = (index: number, value: string) => {
    const digits = value.replace(/\D/g, "");
    if (!digits) {
      const updatedOtp = [...otp];
      updatedOtp[index] = "";
      setOtp(updatedOtp);
      return;
    }
    const updatedOtp = [...otp];
    /*
     * Only accept one digit per box.
     */
    updatedOtp[index] = digits[0];
    setOtp(updatedOtp);
    setError("");
    /*
     * Move automatically to the next box.
     */
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };
  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    /*
     * Move backwards when deleting from
     * an empty box.
     */
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };
  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pastedCode = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pastedCode) {
      return;
    }
    const updatedOtp = ["", "", "", "", "", ""];
    pastedCode.split("").forEach((digit, index) => {
      updatedOtp[index] = digit;
    });
    setOtp(updatedOtp);
    setError("");
    /*
     * Focus the next empty box, or the final box
     * if all six digits were pasted.
     */
    const focusIndex = Math.min(pastedCode.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };
  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }
    try {
      setError("");
      console.log("Verifying phone OTP:", state.phone);
      /*
       * FIRST:
       * Verify the phone number.
       */
      await verifyPhoneOtp({
        phone: state.phone,
        code,
      }).unwrap();
      console.log("Phone verified successfully.");
      /*
       * SECOND:
       * Move to email verification.
       *
       * We keep ALL registration information
       * so the email page can eventually create
       * the account after email verification.
       */
      navigate("/auth/register/email/verify", {
        replace: true,
        state: {
          firstName: state.firstName,
          lastName: state.lastName,
          email: state.email,
          phone: state.phone,
          password: state.password,
          registrationType: state.registrationType,
        },
      });
    } catch (err: unknown) {
      console.error("Phone verification failed:", err);
      const apiError = err as ApiError;
      const message = apiError.data?.message;
      if (Array.isArray(message)) {
        setError(message.join(", "));
      } else {
        setError(message || "The verification code is invalid or has expired.");
      }
    }
  };
  const handleResend = async () => {
    if (secondsLeft > 0 || isResending) {
      return;
    }
    try {
      setError("");
      await sendPhoneOtp({
        phone: state.phone,
      }).unwrap();
      setOtp(["", "", "", "", "", ""]);
      setSecondsLeft(120);
      window.setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 50);
    } catch (err: unknown) {
      console.error("Failed to resend phone OTP:", err);
      const apiError = err as ApiError;
      const message = apiError.data?.message;
      if (Array.isArray(message)) {
        setError(message.join(", "));
      } else {
        setError(message || "We couldn't resend the verification code.");
      }
    }
  };
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };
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
              {maskPhone(state.phone)}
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
                  inputRefs.current[index] = element;
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                autoComplete={index === 0 ? "one-time-code" : "off"}
                aria-label={`Verification digit ${index + 1}`}
                onChange={(event) => handleOtpChange(index, event.target.value)}
                onKeyDown={(event) => handleKeyDown(index, event)}
                onPaste={handlePaste}
                className="&#xD;&#xA;                  h-14&#xD;&#xA;                  w-12&#xD;&#xA;                  rounded-[10px]&#xD;&#xA;                  bg-[#F5F5F5]&#xD;&#xA;                  text-center&#xD;&#xA;                  text-xl&#xD;&#xA;                  font-semibold&#xD;&#xA;                  text-gray-900&#xD;&#xA;                  outline-none&#xD;&#xA;                  transition&#xD;&#xA;                  focus:ring-2&#xD;&#xA;                  focus:ring-green-100&#xD;&#xA;                "
              />
            ))}
          </div>

          {error && (
            <p className="mt-4 text-center text-sm text-red-500">{error}</p>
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
            disabled={secondsLeft > 0 || isResending}
            className="&#xD;&#xA;              mt-4&#xD;&#xA;              w-full&#xD;&#xA;              text-center&#xD;&#xA;              text-sm&#xD;&#xA;              font-medium&#xD;&#xA;              text-gray-700&#xD;&#xA;              hover:text-black&#xD;&#xA;              disabled:cursor-not-allowed&#xD;&#xA;              disabled:text-gray-300&#xD;&#xA;            "
          >
            {isResending ? (
              <LoadingSkeleton variant="inline" label="Sending code" />
            ) : secondsLeft > 0 ? (
              "Didn't get it? Resend code"
            ) : (
              "Resend code"
            )}
          </button>

          <button
            type="button"
            onClick={handleVerify}
            disabled={isVerifying}
            className="&#xD;&#xA;              mt-8&#xD;&#xA;              flex&#xD;&#xA;              h-12&#xD;&#xA;              w-full&#xD;&#xA;              items-center&#xD;&#xA;              justify-center&#xD;&#xA;              rounded-[50px]&#xD;&#xA;              bg-black&#xD;&#xA;              text-sm&#xD;&#xA;              font-semibold&#xD;&#xA;              text-white&#xD;&#xA;              transition&#xD;&#xA;              hover:bg-gray-800&#xD;&#xA;              disabled:cursor-not-allowed&#xD;&#xA;              disabled:bg-gray-300&#xD;&#xA;            "
          >
            {isVerifying ? (
              <LoadingSkeleton variant="inline" label="Verifying" />
            ) : (
              "Verify"
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate(-1)}
            className="&#xD;&#xA;              mt-6&#xD;&#xA;              w-full&#xD;&#xA;              text-center&#xD;&#xA;              text-sm&#xD;&#xA;              font-medium&#xD;&#xA;              text-gray-500&#xD;&#xA;              hover:text-gray-900&#xD;&#xA;            "
          >
            Go back
          </button>
        </div>
      </div>
    </div>
  );
}
