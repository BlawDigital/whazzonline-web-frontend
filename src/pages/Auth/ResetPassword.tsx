import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole } from "lucide-react";
import { useRequestPasswordResetMutation } from "../../api/auth.api";
import { getApiErrorMessage } from "../../core/api/getApiErrorMessage";
import {
  passwordResetContact,
  resetSession,
} from "../../features/onboarding/passwordReset";

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const initial = resetSession(location.state);
  const [method, setMethod] = useState<"email" | "phone">(
    initial?.phone ? "phone" : "email",
  );
  const [value, setValue] = useState(initial?.phone || initial?.email || "");
  const [error, setError] = useState("");
  const [request, { isLoading }] = useRequestPasswordResetMutation();
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-5 py-10">
      <section className="w-full max-w-md">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-900 text-white">
            <LockKeyhole size={25} />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Reset your password
          </h1>
          <p className="mt-2 text-sm leading-6 text-gray-500">
            Use the email address or phone number linked to your account.
          </p>
        </div> 
        <form
          className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
          onSubmit={async (event) => {
            event.preventDefault();
            if (isLoading) return;
            const contact = passwordResetContact(value, method);
            if (!contact) {
              setError(
                method === "email"
                  ? "Enter a valid email address."
                  : "Enter a valid phone number, including your country code outside Nigeria.",
              );
              return;
            }
            setError("");
            try {
              await request(contact).unwrap();
              navigate("/auth/reset-password/verify", {
                state: { ...contact, sentAt: Date.now() },
              });
            } catch (cause) {
              setError(
                getApiErrorMessage(
                  cause,
                  "Unable to send the reset code. Please try again.",
                ),
              );
            }
          }}
        >
          <div className="mb-6 flex gap-2" aria-label="Recovery method">
            {(["email", "phone"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={method === item}
                className={`flex-1 rounded-full px-4 py-2 text-sm ${method === item ? "bg-[#e9f8ef] text-[#14854b]" : "bg-gray-100 text-gray-500"}`}
                onClick={() => {
                  setMethod(item);
                  setValue("");
                  setError("");
                }}
              >
                {item === "email" ? "Email" : "Phone number"}
              </button>
            ))}
          </div>
          <label
            htmlFor="reset-contact"
            className="text-sm font-medium text-gray-700"
          >
            {method === "email" ? "Email address" : "Phone number"}
          </label>
          <input
            id="reset-contact"
            type={method === "email" ? "email" : "tel"}
            autoComplete={method === "email" ? "email" : "tel"}
            value={value}
            onChange={(event) => {
              setValue(event.target.value);
              setError("");
            }}
            placeholder={
              method === "email" ? "name@example.com" : "+234 803 123 4567"
            }
            required
            disabled={isLoading}
            className="mt-2 h-12 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
          />
          {error && (
            <p role="alert" className="mt-4 text-sm text-red-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={!value.trim() || isLoading}
            className="mt-6 h-12 w-full rounded-xl bg-[#27AE60] text-sm font-semibold text-white disabled:opacity-50"
          >
            {isLoading ? "Sending reset code…" : "Send reset code"}
          </button>
          <Link
            to="/auth/login"
            className="mt-6 block text-center text-sm text-gray-500"
          >
            Back to sign in
          </Link>
        </form>
      </section>
    </main>
  );
}
