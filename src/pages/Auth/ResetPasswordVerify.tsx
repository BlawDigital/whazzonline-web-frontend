import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

import { useVerifyPasswordResetMutation } from "../../api/auth.api";

export default function ResetPasswordVerifyPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const email = location.state?.email as string | undefined;

    const [code, setCode] = useState<string[]>(["", "", "", "", "", "",]);

    const [error, setError] = useState("");

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const [verifyPasswordReset, { isLoading }] =
        useVerifyPasswordResetMutation();

    const handleChange = (
        index: number,
        value: string,
    ) => {
        const digit = value.replace(/\D/g, "").slice(-1);

        const updatedCode = [...code];
        updatedCode[index] = digit;

        setCode(updatedCode);
        setError("");

        if (digit && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (
        index: number,
        event: React.KeyboardEvent<HTMLInputElement>,
    ) => {
        if (
            event.key === "Backspace" &&
            !code[index] &&
            index > 0
        ) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>,) => {
        event.preventDefault();

        const pastedCode = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);

        if (!pastedCode) return;

        const updatedCode = ["", "", "", "", "", "",];

        pastedCode.split("").forEach((digit, index) => { updatedCode[index] = digit; });

        setCode(updatedCode);
        setError("");

        const nextIndex = Math.min(pastedCode.length, 5);
        inputRefs.current[nextIndex]?.focus();
    };

    const handleVerify = async () => {
        setError("");

        if (!email) {
            setError(
                "Your reset session has expired. Please request a new code.",
            );
            return;
        }

        const verificationCode = code.join("");

        if (verificationCode.length !== 6) {
            setError("Please enter the 6-digit reset code.");
            return;
        }

        try {
            await verifyPasswordReset({
                email,
                code: verificationCode,
            }).unwrap();

            navigate("/auth/reset-password/new", {
                state: {
                    email,
                    code: verificationCode,
                },
            });
        } catch (error: any) {
            const message =
                error?.data?.message ||
                "The reset code is invalid or has expired.";

            setError(
                Array.isArray(message)
                    ? message[0]
                    : message,
            );
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5">
                {/* Header */}
                <div className="text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-900 text-white">
                        <ShieldCheck size={25} />
                    </div>

                    <h1 className="mt-5 text-2xl font-bold text-gray-900">
                        Enter your reset code
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        We sent a 6-digit reset code to your email.
                        Enter it below to continue.
                    </p>
                </div>

                {/* Form */}
                <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    {/* OTP boxes */}
                    <div className="flex justify-center gap-2.5">
                        {code.map((digit, index) => (
                            <input
                                key={index}
                                ref={(element) => {
                                    inputRefs.current[index] = element;
                                }}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={digit}
                                onChange={(event) =>
                                    handleChange(index, event.target.value)
                                }
                                onKeyDown={(event) =>
                                    handleKeyDown(index, event)
                                }
                                onPaste={handlePaste}
                                autoComplete={
                                    index === 0 ? "one-time-code" : "off"
                                }
                                aria-label={`Reset code digit ${index + 1}`}
                                className="h-12 w-11 rounded-xl border border-gray-200 text-center text-lg font-semibold text-gray-900 outline-none transition focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
                            />
                        ))}
                    </div>

                    {error && (
                        <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                            <p className="text-center text-sm text-red-600">
                                {error}
                            </p>
                        </div>
                    )}

                    {/* Resend */}
                    <div className="mt-6 text-center">
                        <span className="text-sm text-gray-500">
                            Didn't get it?{" "}
                        </span>

                        <button
                            type="button"
                            disabled={isLoading}
                            className="text-sm font-medium text-[#27AE60] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Resend code
                        </button>
                    </div>

                    {/* Verify */}
                    <button
                        type="button"
                        onClick={handleVerify}
                        disabled={code.join("").length !== 6 || isLoading}
                        className="mt-6 h-12 w-full rounded-xl bg-[#27AE60] text-sm font-semibold text-white transition hover:bg-[#219653] disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                        {isLoading ? "Verifying..." : "Verify"}
                    </button>

                    {/* Back */}
                    <div className="mt-6 text-center">
                        <button
                            type="button"
                            onClick={() => navigate("/auth/reset-password")}
                            disabled={isLoading}
                            className="text-sm font-medium text-gray-500"
                        >
                            Back to{" "}
                            <span className="text-[#27AE60] hover:underline">
                                Reset Password
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}