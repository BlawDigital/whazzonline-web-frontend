import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
    useGetCurrentUserQuery,
    useRequestEmailChangeMutation,
    useConfirmEmailChangeMutation,
} from "../../api/auth.api";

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

    /*
     * Prefill the email from the account.
     */
    useEffect(() => {
        if (!user) return;

        setEmail(user.email ?? "");
    }, [user]);

    /*
     * The account is the source of truth.
     */
    const isEmailVerified = Boolean(user?.emailVerified);
    console.log("Data:", isEmailVerified)

    const canSendOtp =
        email.trim().length > 0 &&
        email.includes("@") &&
        !isSendingOtp;

    const canVerify =
        code.trim().length === 6 &&
        !isVerifying;

    const handleSendOtp = async () => {
        if (!user || !canSendOtp) return;

        setError("");

        try {
            await requestEmailChange({
                userId: user.id,
                email: email.trim().toLowerCase(),
            }).unwrap();

            setOtpSent(true);
            setCode("");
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
    };

    const handleVerify = async () => {
        if (!user || !canVerify) return;

        setError("");

        try {
            await confirmEmailChange({
                userId: user.id,
                email: email.trim().toLowerCase(),
                code: code.trim(),
            }).unwrap();

            /*
             * Refresh /auth/me.
             *
             * emailVerified from the account is now the
             * source of truth for the UI.
             */
            await refetchUser();

            setOtpSent(false);
            setCode("");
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

    const handleNext = () => {
        if (!isEmailVerified) return;

        navigate("/profile/complete/3");
    };

    if (isLoadingUser) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50">
                <p className="text-sm text-gray-500">
                    Loading your profile...
                </p>
            </div>
        );
    }

    if (isUserError || !user) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 px-5">
                <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-sm">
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
        <div className="min-h-screen bg-gray-50">
            <div className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8 sm:px-8">

                {/* Progress */}
                <div className="mb-10">
                    <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-[#27AE60]" />
                        <div className="h-1.5 flex-1 rounded-full bg-[#27AE60]" />
                        <div className="h-1.5 flex-1 rounded-full bg-gray-200" />
                        <div className="h-1.5 flex-1 rounded-full bg-gray-200" />
                    </div>

                    <p className="mt-3 text-xs font-medium text-gray-400">
                        Step 2 of 4
                    </p>
                </div>

                {/* Heading */}
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                        Verify your email address.
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-gray-500">
                        We'll use your email to keep your account secure
                        and send you important updates.
                    </p>
                </div>

                {/* Form */}
                <div className="mt-8 space-y-6">

                    {/* Email */}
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
                                setEmail(event.target.value);
                                setOtpSent(false);
                                setCode("");
                                setError("");
                            }}
                            placeholder="Enter your email address"
                            autoComplete="email"
                            disabled={isEmailVerified}
                            className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#27AE60] focus:ring-2 focus:ring-green-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                        />

                        {/* Account status */}
                        {isEmailVerified && (
                            <div className="mt-2 flex items-center gap-2">
                                <span className="text-sm font-medium text-[#27AE60]">
                                    ✓
                                </span>

                                <p className="text-xs font-medium text-[#27AE60]">
                                    Email verified
                                </p>
                            </div>
                        )}
                    </div>

                    {/* OTP */}
                    {!isEmailVerified && otpSent && (
                        <div>
                            <label
                                htmlFor="code"
                                className="text-sm font-medium text-gray-700"
                            >
                                Verification Code
                            </label>

                            <input
                                id="code"
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                value={code}
                                onChange={(event) =>
                                    setCode(
                                        event.target.value.replace(
                                            /\D/g,
                                            "",
                                        ),
                                    )
                                }
                                placeholder="Enter 6-digit code"
                                autoComplete="one-time-code"
                                className="mt-2 h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-center text-sm tracking-[0.3em] text-gray-900 outline-none transition placeholder:text-gray-400 placeholder:tracking-normal focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
                            />

                            <p className="mt-2 text-xs text-gray-400">
                                We sent a verification code to {email}.
                            </p>
                        </div>
                    )}

                    {/* Error */}
                    {error && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                            <p className="text-sm text-red-600">
                                {error}
                            </p>
                        </div>
                    )}

                    {/* Send OTP */}
                    {!isEmailVerified && !otpSent && (
                        <button
                            type="button"
                            disabled={!canSendOtp}
                            onClick={handleSendOtp}
                            className={`h-12 w-full rounded-xl text-sm font-semibold text-white transition ${
                                canSendOtp
                                    ? "bg-[#27AE60] hover:bg-[#219653]"
                                    : "cursor-not-allowed bg-gray-300"
                            }`}
                        >
                            {isSendingOtp
                                ? "Sending..."
                                : "Send verification code"}
                        </button>
                    )}

                    {/* Verify */}
                    {!isEmailVerified && otpSent && (
                        <button
                            type="button"
                            disabled={!canVerify}
                            onClick={handleVerify}
                            className={`h-12 w-full rounded-xl text-sm font-semibold text-white transition ${
                                canVerify
                                    ? "bg-[#27AE60] hover:bg-[#219653]"
                                    : "cursor-not-allowed bg-gray-300"
                            }`}
                        >
                            {isVerifying
                                ? "Verifying..."
                                : "Verify email"}
                        </button>
                    )}

                    {/* Next */}
                    {isEmailVerified && (
                        <button
                            type="button"
                            onClick={handleNext}
                            className="h-12 w-full rounded-xl bg-[#27AE60] text-sm font-semibold text-white transition hover:bg-[#219653]"
                        >
                            Next
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
