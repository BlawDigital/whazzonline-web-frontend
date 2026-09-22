import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import { useRequestPasswordResetMutation } from "../../api/auth.api";

export default function ResetPasswordPage() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [error, setError] = useState("");

    const [requestPasswordReset, { isLoading }] = useRequestPasswordResetMutation();

    const handleSubmit = async () => {
        setError("");

        if (!email.trim()) {
            setError("Please enter your email address.");
            return;
        }
        try {

            await requestPasswordReset({ email: email.trim(), }).unwrap();
            navigate("/auth/reset-password/verify", {
                state: {
                    email: email.trim(),
                },
            });

        } catch (error: any) {
            const message = error?.data?.message || "Unable to send the reset code. Please try again.";

            setError(Array.isArray(message) ? message[0] : message);

        }

        // Backend reset-password request will be added next.
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5">

                {/* Logo / heading */}
                <div className="text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-900 text-white">
                        <LockKeyhole size={25} />
                    </div>

                    <h1 className="mt-5 text-2xl font-bold text-gray-900">
                        Reset your password
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-gray-500">
                        Enter the email address linked to your account.
                    </p>
                </div>

                {/* Reset form */}
                <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

                    <div>
                        <label className="text-sm font-medium text-gray-700">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(event) => {
                                setEmail(event.target.value);
                                setError("");
                            }}
                            placeholder="e.g abc@gmail.com"
                            autoComplete="email"
                            className="mt-2 h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none transition focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
                        />
                    </div>

                    {error && (
                        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
                            <p className="text-sm text-red-600">
                                {error}
                            </p>
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={!email.trim()}
                        className="mt-6 h-12 w-full rounded-xl bg-[#27AE60] text-sm font-semibold text-white transition hover:bg-[#219653] disabled:cursor-not-allowed disabled:bg-gray-300"
                    >
                        {isLoading ? "Sending..." : "Send reset code"}
                        Send reset code
                    </button>

                    <div className="mt-6 text-center">
                        <button
                            type="button"
                            onClick={() => navigate("/auth/login")}
                            className="text-sm font-medium text-black-500 hover:text-gray-900"
                        >
                            Back to {" "}
                            <span className="text-[#27AE60] hover:underline cursor-pointer">
                                Sign in
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}