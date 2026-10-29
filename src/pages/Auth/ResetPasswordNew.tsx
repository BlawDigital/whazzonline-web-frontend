import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useUpdatePasswordResetMutation } from "../../api/auth.api";
import { PasswordField } from "../../features/onboarding/components/auth/PasswordField";
import { resetSession } from "../../features/onboarding/passwordReset";
import { getApiErrorMessage } from "../../core/api/getApiErrorMessage";
import { useAppDispatch } from "../../app/hooks";
import { logout } from "../../store/authSlice";
export default function ResetPasswordNewPage() {
  const location = useLocation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const contact = resetSession(location.state);
  const code =
    typeof location.state?.code === "string" ? location.state.code : "";
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [update, { isLoading }] = useUpdatePasswordResetMutation();
  if (!saved && (!contact || !/^\d{6}$/.test(code)))
    return <Navigate to="/auth/reset-password" replace />;
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-5 py-10">
      <section className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold">
          {saved ? "Password updated" : "Create a new password"}
        </h1>
        {saved ? (
          <>
            <p className="mt-3 text-sm text-gray-500">
              You can now sign in with your new password.
            </p>
            <Link
              to="/auth/login"
              className="mt-6 block rounded-xl bg-[#27AE60] p-3 text-center text-white"
            >
              Back to sign in
            </Link>
          </>
        ) : (
          <form
            className="mt-6 space-y-5"
            onSubmit={async (event) => {
              event.preventDefault();
              if (isLoading) return;
              if (password.length < 8) {
                setError("Use at least 8 characters.");
                return;
              }
              if (password !== confirmation) {
                setError("Your passwords do not match.");
                return;
              }
              setError("");
              if (!contact) return;
              try {
                await update({ ...contact, code, password }).unwrap();
                dispatch(logout());
                setSaved(true);
                navigate(location.pathname, { replace: true, state: null });
              } catch (cause) {
                setError(
                  getApiErrorMessage(
                    cause,
                    "Unable to update your password. Request a new code and try again.",
                  ),
                );
              }
            }}
          >
            <PasswordField
              autoComplete="new-password"
              label="New password"
              value={password}
              onChange={setPassword}
              placeholder="At least 8 characters"
              className="border border-gray-200"
            />
            <PasswordField
              autoComplete="new-password"
              label="Confirm password"
              value={confirmation}
              onChange={setConfirmation}
              placeholder="Re-enter your new password"
              className="border border-gray-200"
            />
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={isLoading || password.length < 8 || !confirmation}
              className="h-12 w-full rounded-xl bg-[#27AE60] text-white disabled:opacity-50"
            >
              {isLoading ? "Saving…" : "Update password"}
            </button>
            <Link
              to="/auth/reset-password"
              className="block text-center text-sm text-gray-500"
            >
              Request a new code
            </Link>
          </form>
        )}
      </section>
    </main>
  );
}
