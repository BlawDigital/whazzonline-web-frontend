import { useState } from "react";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";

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
          from?: { pathname?: string; search?: string };
        } | null
      )?.from;
      navigate(
        from?.pathname ? `${from.pathname}${from.search ?? ""}` : "/vendors",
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

  return (
    <div className="flex min-h-dvh w-full items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
      <section className="w-full max-w-md rounded-2xl bg-white p-5 shadow-lg sm:p-8 md:p-10">
        <h1 className="text-2xl font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-3xl">
          Enter email address
        </h1>

        <p className="mt-3 text-sm leading-6 text-ink-muted sm:text-base">
          Sign in with your email and password.
        </p>

        <div className="mt-7 space-y-5 sm:mt-8 sm:space-y-6">
          <label className="block text-sm font-medium text-ink sm:text-base">
            Email address
            <input
              autoComplete="email"
              className="mt-2 h-12 w-full rounded-xl bg-white px-4 text-sm text-ink outline-none placeholder:text-ink-subtle focus:ring-2 focus:ring-brand sm:h-14 sm:text-base"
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
              className="mt-2 h-12 w-full rounded-xl bg-white px-4 text-sm text-ink outline-none placeholder:text-ink-subtle focus:ring-2 focus:ring-brand sm:h-14 sm:text-base"
            />
          </div>
        </div>

        <div className="mt-3 text-right sm:mt-4">
          <TextLink className="text-xs text-ink sm:text-sm">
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
          onClick={() => void submit()}
        >
          {isLoading ? <LoadingSkeleton variant="inline" label="Signing in" /> : "Continue"}
        </Button>
      </section>
    </div>
  );
}
