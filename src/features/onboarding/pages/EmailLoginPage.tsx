import { useState } from "react";

import { useLoginMutation } from "../../../api/auth.api";
import { useAppDispatch } from "../../../app/hooks";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { Button } from "../../../shared/components/Button";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { TextLink } from "../../../shared/components/TextLink";
import { setCredentials } from "../../../store/authSlice";
import { PasswordField } from "../components/auth/PasswordField";
import { isValidEmail, normalizeEmail } from "../validation/email";

export function EmailLoginPage({ onComplete }: { onComplete: () => void }) {
  const dispatch = useAppDispatch();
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
      dispatch(setCredentials({ accessToken: response.accessToken }));
      onComplete();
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
    <div className="grid min-h-[100dvh] flex-1 place-items-center px-5 py-14 sm:min-h-[calc(100dvh-24px)]">
      <section className="w-full max-w-[450px] rounded-[18px] bg-surface-subtle p-8 shadow-card sm:p-10">
        <h1 className="text-[22px] font-medium tracking-[-0.04em] text-ink">Enter email address</h1>
        <p className="mt-2 text-[10px] text-ink-muted">Sign in with your email and password.</p>

        <div className="mt-6 space-y-4">
          <label className="block text-[9px] text-ink">
            Email address
            <input
              autoComplete="email"
              className="mt-2 h-12 w-full rounded-control bg-white px-4 text-[11px] text-ink outline-none placeholder:text-ink-subtle focus:ring-2 focus:ring-brand"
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
          <PasswordField autoComplete="current-password" label="Password" onChange={setPassword} placeholder="Enter password" value={password} />
        </div>

        <div className="mt-3 text-right">
          <TextLink className="text-[9px] text-ink">Forgot password?</TextLink>
        </div>
        <ErrorMessage message={error} />
        <Button className="mt-5" disabled={isLoading} onClick={() => void submit()}>
          {isLoading ? "Signing in..." : "Continue"}
        </Button>
      </section>
    </div>
  );
}
