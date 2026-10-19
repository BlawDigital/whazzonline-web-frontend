import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useLoginMutation } from "../../../api/auth.api";
import { useAppDispatch } from "../../../app/hooks";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { Button } from "../../../shared/components/Button";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { TextLink } from "../../../shared/components/TextLink";
import { setCredentials } from "../../../store/authSlice";
import { PasswordField } from "../components/auth/PasswordField";
import { isValidEmail, normalizeEmail } from "../validation/email";
import { accountDestination } from "../authDestination";
export function EmailLoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loginWithEmail, { isLoading }] = useLoginMutation();
  const submit = async () => {
    const normalizedEmail = normalizeEmail(email);
    if (!isValidEmail(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }
    setError(null);
    try {
      const response = await loginWithEmail({
        email: normalizedEmail,
        password,
      }).unwrap();
      dispatch(
        setCredentials({
          accessToken: response.accessToken,
        }),
      );
      const from = (
        location.state as {
          from?: {
            pathname?: string;
            search?: string;
          };
        } | null
      )?.from;
      navigate(
        accountDestination(response.user, {
          returnTo: from?.pathname
            ? `${from.pathname}${from.search ?? ""}`
            : undefined,
        }),
        { replace: true },
      );
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "We could not sign you in. Check your details and try again.",
        ),
      );
    }
  };
  // const inputClassName =
  // "mt-2 h-12 w-full rounded-xl border border-gray-500 bg-white px-4 text-sm text-gray-900 " +
  // "outline-none placeholder:text-gray-500 " +
  // "focus:border-brand focus:ring-2 focus:ring-brand " +
  // "aria-[invalid=true]:border-red-600 sm:h-14 sm:text-base";
  return (
    <div className="flex min-h-dvh w-full items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
      <section className="w-full max-w-md rounded-2xl bg-white p-5 shadow-lg sm:p-8 md:p-10">
        <h1 className="text-2xl font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-3xl">
          Enter email address
        </h1>

        <p className="mt-3 text-sm leading-6 text-ink-muted sm:text-base">
          Sign in with your email and password.
        </p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit();
          }}
        >
          <div className="mt-7 space-y-5 sm:mt-8 sm:space-y-6">
            <label className="block text-sm font-medium text-ink sm:text-base">
              Email address
              <input
                autoComplete="email"
                className="mt-2 h-12 w-full rounded-xl border border-[#89929d] bg-white px-4 text-sm text-[#17212b] shadow-sm outline-none placeholder:text-[#59636f] focus:border-[#14854b] focus:ring-2 focus:ring-[#27AE60]/30 sm:h-14 sm:text-base"
                inputMode="email"
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError(null);
                }}
                placeholder="e.g. name@example.com"
                type="email"
                value={email}
              />
            </label>

            <div>
              <PasswordField
                autoComplete="current-password"
                label="Password"
                onChange={(value) => {
                  setPassword(value);
                  setError(null);
                }}
                placeholder="Enter password"
                value={password}
                className="mt-2 h-12 w-full rounded-xl border border-[#89929d] bg-white px-4 text-sm text-[#17212b] shadow-sm outline-none focus-within:border-[#14854b] focus-within:ring-2 focus-within:ring-[#27AE60]/30 sm:h-14 sm:text-base"
              />
            </div>
          </div>

          <div className="mt-3 text-right sm:mt-4">
            <TextLink
              className="text-xs text-ink sm:text-sm"
              onClick={() =>
                navigate("/auth/reset-password", { state: { email } })
              }
            >
              Forgot password?
            </TextLink>
          </div>

          {error ? (
            <div className="mt-4">
              <ErrorMessage message={error} />
            </div>
          ) : null}

          <Button
            className="mt-5 h-12 w-full rounded-full bg-black text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled sm:mt-6 sm:h-14 sm:text-base"
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? (
              <span role="status" className="inline-flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Signing in…
              </span>
            ) : (
              "Continue"
            )}
          </Button>
        </form>
      </section>
    </div>
  );
}
