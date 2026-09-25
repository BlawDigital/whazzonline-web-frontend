import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    useGetCurrentUserQuery,
    useRequestEmailChangeMutation,
    useConfirmEmailChangeMutation,
} from "../../api/auth.api";
import ProgressDots from "../../features/onboarding/components/visuals/ProgressDots";

export default function CompleteProfileStep2() {
    const navigate = useNavigate();

    const {
        data: user,
        isLoading: isLoadingUser,
        isError: isUserError,
        refetch: refetchUser,
    } = useGetCurrentUserQuery();

    const [
        requestEmailChange,
        { isLoading: isSendingOtp },
    ] = useRequestEmailChangeMutation();

    const [
        confirmEmailChange,
        { isLoading: isVerifying },
    ] = useConfirmEmailChangeMutation();

    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [otpSent, setOtpSent] = useState(false);
    const [error, setError] = useState("");
    const [otpTimeLeft, setOtpTimeLeft] = useState(120);

    const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

    useEffect(() => {
        if (!user) return;

        const currentEmail = user.email ?? "";

        setEmail(currentEmail);
    }, [user]);


    useEffect(() => {
        if (!otpSent) return;

        const interval = window.setInterval(() => {
            setOtpTimeLeft((previousTime) => {
                if (previousTime <= 1) {
                    window.clearInterval(interval);
                    return 0;
                }

                return previousTime - 1;
            });
        }, 1000);

        return () => {
            window.clearInterval(interval);
        };
    }, [otpSent]);

    /*
     * Format OTP timer.
     */
    const formatOtpTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;

        return `${minutes}:${remainingSeconds
            .toString()
            .padStart(2, "0")}`;
    };

    /*
     * Mask email address.
     *
     * Example:
     * bryanrussell@gmail.com
     * becomes:
     * bryan*****@gmail.com
     */
    const maskEmail = (value: string) => {
        const [localPart, domain] = value.split("@");

        if (!localPart || !domain) {
            return value;
        }

        if (localPart.length <= 3) {
            return `${localPart[0] ?? ""}***@${domain}`;
        }

        return `${localPart.slice(0, 5)}****@${domain}`;
    };


    const canContinue =
        email.trim().length > 0 &&
        email.includes("@") &&
        !isSendingOtp &&
        !isVerifying;

    const canVerify =
        code.trim().length === 6 &&
        !isVerifying &&
        otpTimeLeft > 0;

    /*
     * Handle OTP input.
     */
    const handleOtpChange = (
        index: number,
        value: string,
    ) => {
        const numericValue = value.replace(/\D/g, "");

        if (!numericValue) return;

        const digits = code.split("");

        digits[index] = numericValue.slice(-1);

        const newCode = digits.join("").slice(0, 6);

        setCode(newCode);
        setError("");

        /*
         * Move to the next OTP box.
         */
        if (index < 5) {
            otpRefs.current[index + 1]?.focus();
        }
    };

    /*
     * Handle OTP backspace.
     */
    const handleOtpKeyDown = (
        index: number,
        event: React.KeyboardEvent<HTMLInputElement>,
    ) => {
        if (
            event.key === "Backspace" &&
            !code[index] &&
            index > 0
        ) {
            otpRefs.current[index - 1]?.focus();
        }
    };

    /*
     * Handle pasting a complete OTP.
     */
    const handleOtpPaste = (
        event: React.ClipboardEvent<HTMLInputElement>,
    ) => {
        event.preventDefault();

        const pastedCode = event.clipboardData
            .getData("text")
            .replace(/\D/g, "")
            .slice(0, 6);

        if (!pastedCode) return;

        setCode(pastedCode);
        setError("");

        const nextIndex = Math.min(
            pastedCode.length,
            5,
        );

        otpRefs.current[nextIndex]?.focus();
    };
    const handleContinue = async () => {
        if (!user) return;

        setError("");

        // STEP 2A:
        // Send verification code
        if (!otpSent) {
            if (!canContinue) return;

            try {
                await requestEmailChange({
                    userId: user.id,
                    email: email.trim().toLowerCase(),
                }).unwrap();

                setOtpSent(true);
                setCode("");
                setOtpTimeLeft(120);

                setTimeout(() => {
                    otpRefs.current[0]?.focus();
                }, 50);
            } catch (error: any) {
                console.error(
                    "Failed to send email verification:",
                    error,
                );

                setError(
                    error?.data?.message ||
                    "We couldn't send the verification code. Please try again.",
                );
            }

            return;
        }

        // STEP 2B:
        // Verify the OTP
        if (!canVerify) return;

        try {
            const normalizedEmail = email
                .trim()
                .toLowerCase();

            await confirmEmailChange({
                userId: user.id,
                email: normalizedEmail,
                code: code.trim(),
            }).unwrap();

            // Refresh the user account
            await refetchUser();

            // Move directly to Step 3
            navigate("/profile/complete/3");
        } catch (error: any) {
            console.error(
                "Failed to verify email:",
                error,
            );

            setError(
                error?.data?.message ||
                "We couldn't verify your email. Please check the code and try again.",
            );
        }
    };


    if (isLoadingUser) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-white">
                <p className="text-sm text-gray-500">
                    Loading your profile...
                </p>
            </div>
        );
    }

    if (isUserError || !user) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-white px-5">
                <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-lg">
                    <h1 className="text-lg font-semibold text-gray-900">
                        We couldn't load your profile
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Please refresh the page and try again.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8 sm:px-8">

                {/* Progress */}
                <div className="mb-10 flex justify-end">
                    <ProgressDots currentStep={2} />
                </div>

                {/* Main Card */}
                <div className="rounded-2xl bg-white p-6 shadow-lg sm:p-8">

                    {/* Heading */}
                    {!otpSent ? (
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                                Enter your email address.
                            </h1>

                            <p className="mt-3 text-sm leading-6 text-gray-500">
                                A 6 digit verification code will be sent to your email address.
                            </p>
                        </div>
                    ) : (
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                                Enter your verification code
                            </h1>

                            <p className="mt-3 text-sm leading-6 text-gray-500">
                                We sent a 6-digit code to{" "}
                                <span className="font-medium text-gray-700">
                                    {maskEmail(email)}
                                </span>
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                It expires in{" "}
                                <span
                                    role="timer"
                                    aria-live="polite"
                                    className={`font-medium ${otpTimeLeft <= 30
                                            ? "text-red-500"
                                            : "text-gray-700"
                                        }`}
                                >
                                    {formatOtpTime(otpTimeLeft)}
                                </span>
                            </p>
                        </div>
                    )}

                    {/* Form */}
                    <div className="mt-8 space-y-6">

                        {!otpSent ? (
                            <>
                                {/* Email Form */}
                                <div>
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
                                            setEmail(
                                                event.target.value,
                                            );
                                            setError("");
                                        }}
                                        placeholder="Enter your email address"
                                        autoComplete="email"
                                        disabled={
                                            isSendingOtp ||
                                            isVerifying
                                        }
                                        className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#27AE60] focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                                    />
                                </div>

                                {/* Error */}
                                {error && (
                                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                                        <p className="text-sm text-red-600">
                                            {error}
                                        </p>
                                    </div>
                                )}

                                {/* Send OTP */}
                                <button
                                    type="button"
                                    disabled={!canContinue}
                                    onClick={handleContinue}
                                    className={`h-12 w-full rounded-full text-sm font-semibold text-white transition ${canContinue
                                            ? "bg-[#000000] hover:bg-gray-800"
                                            : "cursor-not-allowed bg-gray-300"
                                        }`}
                                >
                                    {isSendingOtp ? "Sending..." : "Continue"}
                                </button>
                            </>
                        ) : (
                            <>
                                {/* OTP Form */}
                                <div>
                                    <div className="flex justify-between gap-2 sm:gap-3">
                                        {Array.from({
                                            length: 6,
                                        }).map((_, index) => (
                                            <input
                                                key={index}
                                                ref={(element) => {
                                                    otpRefs.current[index] =
                                                        element;
                                                }}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={1}
                                                value={
                                                    code[index] ?? ""
                                                }
                                                onChange={(event) =>
                                                    handleOtpChange(
                                                        index,
                                                        event.target
                                                            .value,
                                                    )
                                                }
                                                onKeyDown={(event) =>
                                                    handleOtpKeyDown(
                                                        index,
                                                        event,
                                                    )
                                                }
                                                onPaste={
                                                    handleOtpPaste
                                                }
                                                autoComplete={
                                                    index === 0
                                                        ? "one-time-code"
                                                        : "off"
                                                }
                                                className="h-14 w-12 rounded-xl border border-gray-200 bg-white text-center text-lg font-semibold text-gray-900 outline-none transition focus:border-[#27AE60] focus:ring-2 focus:ring-green-100 sm:h-14 sm:w-14"
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Error */}
                                {error && (
                                    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                                        <p className="text-sm text-red-600">
                                            {error}
                                        </p>
                                    </div>
                                )}

                                {/* Verify */}
                                <button
                                    type="button"
                                    disabled={!canVerify}
                                    onClick={handleContinue}
                                    className={`h-12 w-full rounded-full text-sm font-semibold text-white transition ${canVerify
                                            ? "bg-[#000000] hover:bg-gray-800"
                                            : "cursor-not-allowed bg-gray-300"
                                        }`}
                                >
                                    {isVerifying ? "Verifying..." : "Verify"}
                                </button>

                                {/* Change Email */}
                                <button
                                    type="button"
                                    disabled={
                                        isVerifying ||
                                        isSendingOtp
                                    }
                                    onClick={() => {
                                        setOtpSent(false);
                                        setCode("");
                                        setError("");
                                        setOtpTimeLeft(120);
                                    }}
                                    className="h-12 w-full rounded-full border border-gray-200 bg-white text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Change email
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}