import { PasswordInput } from "../../../shared/components/PasswordInput";
import { useState } from "react";

import { useAppDispatch } from "../../../app/hooks";
import { useLoginMutation } from "../../../api/auth.api";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { setCredentials } from "../../../store/authSlice";
import { useLocation, useNavigate } from "react-router-dom";
import { accountDestination } from "../authDestination";

import { Button } from "../../../shared/components/Button";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { TextLink } from "../../../shared/components/TextLink";

type PhonePasswordPageProps = {
  phone: string;
  onBack: () => void;
  onSuccess: () => void;
};

export function PhonePasswordPage({
  phone,
  onBack,
  onSuccess,
}: PhonePasswordPageProps) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [login, { isLoading }] = useLoginMutation();

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!password || isLoading) return;

    setError(null);

    try {
      const result = await login({
        phone,
        password,
      }).unwrap();

      dispatch(
        setCredentials({
          accessToken: result.accessToken,
        }),
      );

      onSuccess();
      const from = (
        location.state as {
          from?: { pathname?: string; search?: string };
        } | null
      )?.from;
      navigate(
        accountDestination(result.user, {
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
          "We could not sign you in. Check your password and try again.",
        ),
      );
    }
  };

  return (
    <div className="grid min-h-dvh w-full min-w-0 flex-1 grid-cols-[minmax(0,1fr)] place-items-center px-4 py-8 sm:px-5 sm:py-14">
      <section className="w-full min-w-0 max-w-112.5 rounded-[18px] bg-white p-5 shadow-card sm:p-10">
        <h1 className="text-[22px] font-medium tracking-[-0.04em] text-ink">
          Enter your password
        </h1>

        <p className="mt-2 text-[10px] leading-relaxed text-ink-muted">
          Sign in to your Whazzonline account using your phone number and
          password.
        </p>

        <div className="mt-6 rounded-control bg-surface-subtle px-4 py-3">
          <p className="text-[10px] text-ink-muted">Phone number</p>
          <p className="mt-1 text-sm font-medium text-ink">{phone}</p>
          <TextLink onClick={onBack}>Change phone number</TextLink>
        </div>

        <label
          className="mt-6 block text-sm font-medium text-ink"
          htmlFor="signin-password"
        >
          Password
        </label>

        <PasswordInput
          autoComplete="current-password"
          className="mt-2 h-12 w-full rounded-control border border-[#89929d] bg-white px-3 text-sm text-[#17212b] outline-none focus:border-[#14854b] focus:ring-2 focus:ring-[#27AE60]/30"
          id="signin-password"
          onChange={(event) => {
            setPassword(event.target.value);
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") void submit();
          }}
          placeholder="Enter your password"

          value={password}
        />

        <div className="mt-3 text-right">
          <TextLink
            onClick={() =>
              navigate("/auth/reset-password", { state: { phone } })
            }
          >
            Forgot password?
          </TextLink>
        </div>
        <ErrorMessage message={error} />

        <Button
          className="mt-6"
          disabled={!password || isLoading}
          onClick={() => void submit()}
        >
          {isLoading ? (
            <LoadingSkeleton variant="inline" label="Signing in" />
          ) : (
            "Sign In"
          )}
        </Button>

        <p className="mt-5 text-center text-[9px] text-ink">
          Don't have an account? <TextLink onClick={onBack}>Go back</TextLink>
        </p>
      </section>
    </div>
  );
}
