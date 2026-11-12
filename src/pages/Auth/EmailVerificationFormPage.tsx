import { useEffect, useRef, useState } from "react";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  useSendEmailOtpMutation,
  useVerifyEmailOtpMutation,
  useRegisterMutation,
  useLoginMutation,
} from "../../api/auth.api";
import { setCredentials } from "../../store/authSlice";
import { accountDestination } from "../../features/onboarding/authDestination";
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
export default function EmailVerificationFormPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const previousState = location.state as RegistrationState | null;
  const [email, setEmail] = useState(previousState?.email ?? "");
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [showOtp, setShowOtp] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [error, setError] = useState("");
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [sendEmailOtp, { isLoading: isSending }] = useSendEmailOtpMutation();
  const [verifyEmailOtp, { isLoading: isVerifying }] =
    useVerifyEmailOtpMutation();
  const [register, { isLoading: isRegistering }] = useRegisterMutation();
  const [login, { isLoading: isLoggingIn }] = useLoginMutation();
  /*
   * If the user opens this page directly without
   * coming from phone verification, send them
   * back to registration.
   */
  useEffect(() => {
    if (
      !previousState?.phone ||
      !previousState?.firstName ||
      !previousState?.lastName ||
      !previousState?.email ||
      !previousState?.password ||
      !previousState?.registrationType
    ) {
      navigate("/auth/register/email", {
        replace: true,
      });
    }
  }, [previousState, navigate]);
  /*
   * OTP countdown.
   */
  useEffect(() => {
    if (!showOtp || secondsLeft <= 0) {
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
  }, [showOtp, secondsLeft]);
  if (
    !previousState?.phone ||
    !previousState?.firstName ||
    !previousState?.lastName ||
    !previousState?.email ||
    !previousState?.password ||
    !previousState?.registrationType
  ) {
    return null;
  }
  /*
   * Show the OTP boxes on this same page.
   */
  const showOtpInput = (normalizedEmail: string) => {
    setEmail(normalizedEmail);
    setShowOtp(true);
    setSecondsLeft(120);
    setError("");
    setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 100);
  };
  /*
   * Send email OTP.
   */
  const handleContinue = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    try {
      setError("");
      console.log("Sending email OTP to:", normalizedEmail);
      await sendEmailOtp({
        email: normalizedEmail,
      }).unwrap();
      console.log("Email OTP sent successfully.");
      showOtpInput(normalizedEmail);
    } catch (err: unknown) {
      const apiError = err as ApiError;
      console.error("Failed to send email OTP:", apiError);
      const message = apiError.data?.message;
      const messageText = Array.isArray(message)
        ? message.join(", ")
        : (message ?? "");
      /*
       * If an OTP already exists, allow the user
       * to enter the existing OTP.
       */
      if (messageText.toLowerCase().includes("already been sent")) {
        showOtpInput(normalizedEmail);
        return;
      }
      setError(
        messageText ||
          "We couldn't send the verification code. Please try again.",
      );
    }
  };
  /*
   * Handle OTP box input.
   */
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
     * If multiple digits are entered, take the first
     * digit for this box.
     */
    updatedOtp[index] = digits[0];
    setOtp(updatedOtp);
    setError("");
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };
  /*
   * Handle backspace.
   */
  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };
  /*
   * Allow pasting the entire 6-digit code.
   */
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
    const focusIndex = Math.min(pastedCode.length, 5);
    inputRefs.current[focusIndex]?.focus();
  };
  /*
   * Verify email OTP.
   *
   * Flow:
   *
   * 1. Verify email.
   * 2. Register account.
   * 3. Login using the newly created account.
   * 4. Save returned access token.
   * 5. Navigate to vendors.
   */
  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }
    try {
      setError("");
      const normalizedEmail = email.trim().toLowerCase();
      /*
       * STEP 1:
       * Verify email.
       */
      console.log("Verifying email OTP:", normalizedEmail);
      await verifyEmailOtp({
        email: normalizedEmail,
        code,
      }).unwrap();
      console.log("Email verified successfully.");
      /*
       * STEP 2:
       * Register the account.
       *
       * Phone verification has already happened
       * before reaching this page.
       */
      console.log("Registering account...");
      const registerResponse = await register({
        firstName: previousState.firstName,
        lastName: previousState.lastName,
        email: normalizedEmail,
        phone: previousState.phone,
        password: previousState.password,
        registrationType: previousState.registrationType,
      }).unwrap();
      console.log("Account registered successfully:", registerResponse);
      /*
       * STEP 3:
       * Login after registration.
       *
       * register() returns the user but does NOT
       * return an accessToken.
       */
      console.log("Logging in after registration...");
      const loginResponse = await login({
        email: normalizedEmail,
        password: previousState.password,
      }).unwrap();
      console.log("Login successful.");
      /*
       * STEP 4:
       * Save JWT/access token in Redux
       * and localStorage through setCredentials().
       */
      dispatch(
        setCredentials({
          accessToken: loginResponse.accessToken,
        }),
      );
      console.log("Access token saved.");
      /*
       * STEP 5:
       * Registration is complete.
       */
      navigate(accountDestination(loginResponse.user, { registration: true }), {
        replace: true,
      });
    } catch (err: unknown) {
      const apiError = err as ApiError;
      console.error("Email verification, registration, or login failed:", apiError);
      const message = apiError.data?.message;
      if (Array.isArray(message)) {
        setError(message.join(", "));
      } else {
        setError(
          message ||
            "The verification code is invalid or the account could not be created.",
        );
      }
    }
  };
  /*
   * Resend OTP after countdown expires.
   */
  const handleResend = async () => {
    if (secondsLeft > 0 || isSending) {
      return;
    }
    try {
      setError("");
      await sendEmailOtp({
        email,
      }).unwrap();
      setOtp(["", "", "", "", "", ""]);
      setSecondsLeft(120);
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    } catch (err: unknown) {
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
  const isProcessing = isVerifying || isRegistering || isLoggingIn;
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
        <div className="text-center">
          {!showOtp ? (
            <>
              <h1 className="text-2xl font-bold text-gray-900">
                What's your email address?
              </h1>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                We'll send a verification code to confirm your email address.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-2xl font-bold text-gray-900">
                Enter your verification code
              </h1>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                We sent a 6-digit code to
              </p>

              <p className="mt-1 text-sm font-medium text-gray-700">{email}</p>
            </>
          )}
        </div>

        <div className="mt-8 p-6">
          {!showOtp ? (
            <>
              <label
                htmlFor="email"
                className="text-sm font-medium text-gray-700"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                }}
                placeholder="you@example.com"
                autoComplete="email"
                className="&#xD;&#xA;                  mt-2&#xD;&#xA;                  h-12&#xD;&#xA;                  w-full&#xD;&#xA;                  rounded-[10px]&#xD;&#xA;                  bg-[#F5F5F5]&#xD;&#xA;                  px-4&#xD;&#xA;                  text-sm&#xD;&#xA;                  text-gray-900&#xD;&#xA;                  outline-none&#xD;&#xA;                  transition&#xD;&#xA;                  focus:ring-2&#xD;&#xA;                  focus:ring-green-100&#xD;&#xA;                "
              />

              {error && (
                <p className="mt-2 px-2 text-sm text-red-500">{error}</p>
              )}

              <p className="mt-4 px-2 text-xs leading-5 text-gray-500">
                Your email will be used to secure your WhazzOnline account.
              </p>

              <button
                type="button"
                onClick={handleContinue}
                disabled={isSending}
                className="&#xD;&#xA;                  mt-10&#xD;&#xA;                  flex&#xD;&#xA;                  h-12&#xD;&#xA;                  w-full&#xD;&#xA;                  items-center&#xD;&#xA;                  justify-center&#xD;&#xA;                  rounded-[50px]&#xD;&#xA;                  bg-black&#xD;&#xA;                  text-sm&#xD;&#xA;                  font-semibold&#xD;&#xA;                  text-white&#xD;&#xA;                  transition&#xD;&#xA;                  hover:bg-gray-800&#xD;&#xA;                  disabled:cursor-not-allowed&#xD;&#xA;                  disabled:bg-gray-300&#xD;&#xA;                "
              >
                {isSending ? (
                  <LoadingSkeleton variant="inline" label="Sending code" />
                ) : (
                  "Continue"
                )}
              </button>
            </>
          ) : (
            <>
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
                    onChange={(event) =>
                      handleOtpChange(index, event.target.value)
                    }
                    onKeyDown={(event) => handleKeyDown(index, event)}
                    onPaste={handlePaste}
                    className="&#xD;&#xA;                      h-14&#xD;&#xA;                      w-12&#xD;&#xA;                      rounded-[10px]&#xD;&#xA;                      bg-[#F5F5F5]&#xD;&#xA;                      text-center&#xD;&#xA;                      text-xl&#xD;&#xA;                      font-semibold&#xD;&#xA;                      text-gray-900&#xD;&#xA;                      outline-none&#xD;&#xA;                      transition&#xD;&#xA;                      focus:ring-2&#xD;&#xA;                      focus:ring-green-100&#xD;&#xA;                    "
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
                disabled={secondsLeft > 0 || isSending}
                className="&#xD;&#xA;                  mt-4&#xD;&#xA;                  w-full&#xD;&#xA;                  text-center&#xD;&#xA;                  text-sm&#xD;&#xA;                  font-medium&#xD;&#xA;                  text-gray-700&#xD;&#xA;                  hover:text-black&#xD;&#xA;                  disabled:cursor-not-allowed&#xD;&#xA;                  disabled:text-gray-300&#xD;&#xA;                "
              >
                {isSending ? (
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
                disabled={isProcessing}
                className="&#xD;&#xA;                  mt-8&#xD;&#xA;                  flex&#xD;&#xA;                  h-12&#xD;&#xA;                  w-full&#xD;&#xA;                  items-center&#xD;&#xA;                  justify-center&#xD;&#xA;                  rounded-[50px]&#xD;&#xA;                  bg-black&#xD;&#xA;                  text-sm&#xD;&#xA;                  font-semibold&#xD;&#xA;                  text-white&#xD;&#xA;                  transition&#xD;&#xA;                  hover:bg-gray-800&#xD;&#xA;                  disabled:cursor-not-allowed&#xD;&#xA;                  disabled:bg-gray-300&#xD;&#xA;                "
              >
                {isVerifying ? (
                  <LoadingSkeleton variant="inline" label="Verifying" />
                ) : isRegistering ? (
                  <LoadingSkeleton variant="inline" label="Creating account" />
                ) : isLoggingIn ? (
                  <LoadingSkeleton variant="inline" label="Signing in" />
                ) : (
                  "Verify"
                )}
              </button>
            </>
          )}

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
