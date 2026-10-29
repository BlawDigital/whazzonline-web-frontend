import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import {
  useRequestPasswordResetMutation,
  useVerifyPasswordResetMutation,
} from "../../api/auth.api";
import { resetSession } from "../../features/onboarding/passwordReset";
import { getApiErrorMessage } from "../../core/api/getApiErrorMessage";
export default function ResetPasswordVerifyPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const contact = resetSession(location.state);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [sentAt, setSentAt] = useState(() =>
    typeof location.state?.sentAt === "number"
      ? location.state.sentAt
      : Date.now(),
  );
  const [now, setNow] = useState(Date.now);
  const [verify, { isLoading }] = useVerifyPasswordResetMutation();
  const [resend, { isLoading: isResending }] =
    useRequestPasswordResetMutation();
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const remaining = Math.max(0, 120 - Math.floor((now - sentAt) / 1000));
  if (!contact) return <Navigate to="/auth/reset-password" replace />;
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-5 py-10">
      <section className="w-full max-w-md">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-900 text-white">
            <ShieldCheck size={25} />
          </div>
          <h1 className="mt-5 text-2xl font-bold">Enter your reset code</h1>
          <p className="mt-2 text-sm leading-6 text-gray-500">
            If these details are linked to an account, a 6-digit code has been
            sent by {contact.phone ? "SMS" : "email"} to{" "}
            {contact.phone || contact.email}.
          </p>
        </div>
        <form
          className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
          onSubmit={async (event) => {
            event.preventDefault();
            if (isLoading || isResending || code.length !== 6 || !remaining)
              return;
            setError("");
            try {
              await verify({ ...contact, code }).unwrap();
              navigate("/auth/reset-password/new", {
                replace: true,
                state: { ...contact, code },
              });
            } catch (cause) {
              setError(
                getApiErrorMessage(
                  cause,
                  "The reset code is invalid or has expired.",
                ),
              );
            }
          }}
        >
          <label
            htmlFor="reset-code"
            className="text-sm font-medium text-gray-700"
          >
            6-digit reset code
          </label>
          <input
            id="reset-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={code}
            onChange={(event) => {
              setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
              setError("");
            }}
            className="mt-2 h-14 w-full rounded-xl border border-gray-200 text-center text-xl tracking-[0.5em] outline-none focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
          />
          <p className="mt-3 text-center text-sm text-gray-500">
            {remaining
              ? `Code expires in ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`
              : "Your code has expired. Request a new one."}
          </p>
          {error && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            type="button"
            disabled={isLoading || isResending || remaining > 0}
            className="mt-5 w-full text-center text-sm text-[#14854b] disabled:text-gray-400"
            onClick={async () => {
              if (isResending || remaining > 0) return;
              setError("");
              try {
                await resend(contact).unwrap();
                const time = Date.now();
                setSentAt(time);
                setNow(time);
                setCode("");
              } catch (cause) {
                setError(
                  getApiErrorMessage(
                    cause,
                    "Unable to resend your code. Please try again.",
                  ),
                );
              }
            }}
          >
            {isResending ? "Sending…" : "Resend code"}
          </button>
          <button
            type="submit"
            disabled={
              code.length !== 6 || isLoading || isResending || !remaining
            }
            className="mt-6 h-12 w-full rounded-xl bg-[#27AE60] text-white disabled:opacity-50"
          >
            {isLoading ? "Verifying…" : "Verify"}
          </button>
          <Link
            to="/auth/reset-password"
            className="mt-6 block text-center text-sm text-gray-500"
          >
            Use another email or phone number
          </Link>
        </form>
      </section>
    </main>
  );
}
