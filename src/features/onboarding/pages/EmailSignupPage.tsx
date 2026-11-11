// import { useState } from "react";
// // import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
// // import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
// import { Button } from "../../../shared/components/Button";
// import { ErrorMessage } from "../../../shared/components/ErrorMessage";
// import { PasswordField } from "../components/auth/PasswordField";
// // import { useSendEmailOtpMutation } from "../../../api/auth.api";
// import {
//   isValidEmail,
//   normalizeEmail,
//   validateSignupPassword,
// } from "../validation/email";
// type EmailSignupPageProps = {
//   onContinue: (email: string, password: string) => void;
// };
// export function EmailSignupPage({ onContinue }: EmailSignupPageProps) {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [error, setError] = useState<string | null>(null);
//   // const [sendEmailOtp, { isLoading }] = useSendEmailOtpMutation();
//   // const submit = async () => {
//   //   const normalizedEmail = normalizeEmail(email);
//   //   if (!isValidEmail(normalizedEmail)) {
//   //     setError("Enter a valid email address.");
//   //     return;
//   //   }
//   //   const passwordError = validateSignupPassword(password);
//   //   if (passwordError) {
//   //     setError(passwordError);
//   //     return;
//   //   }
//   //   if (password !== confirmPassword) {
//   //     setError("The passwords do not match.");
//   //     return;
//   //   }
//   //   setError(null);
//   //   try {
//   //     await sendEmailOtp({ email: normalizedEmail }).unwrap();
//   //     onContinue(normalizedEmail, password);
//   //   } catch (requestError) {
//   //     setError(
//   //       getApiErrorMessage(
//   //         requestError,
//   //         "We could not send the verification email. Please try again.",
//   //       ),
//   //     );
//   //   }
//   // };
//   const submit = () => {
//     const normalizedEmail = normalizeEmail(email);
//     if (!isValidEmail(normalizedEmail)) {
//       setError("Enter a valid email address.");
//       return;
//     }
//     const passwordError = validateSignupPassword(password);
//     if (passwordError) {
//       setError(passwordError);
//       return;
//     }
//     if (password !== confirmPassword) {
//       setError("The passwords do not match.");
//       return;
//     }
//     setError(null);
//     onContinue(normalizedEmail, password);
//   };
//   return (
//     <div className="grid min-h-dvh flex-1 place-items-center px-5 py-14 sm:min-h-[calc(100dvh-24px)]">
//       <section className="w-full max-w-112.5 rounded-[18px] bg-surface-subtle p-8 shadow-card sm:p-10">
//         <h1 className="text-[22px] font-medium tracking-[-0.04em] text-ink">
//           Create account with email
//         </h1>
//         <p className="mt-2 text-[10px] text-ink-muted">
//           {/* Verify your email, then complete your buyer profile. */}
//             Create your account, then complete your buyer profile.
//         </p>
//         <div className="mt-6 space-y-4">
//           <label className="block text-[9px] text-ink">
//             Email address
//             <input
//               autoComplete="email"
//               className="mt-2 h-12 w-full rounded-control bg-white px-4 text-[11px] text-ink outline-none placeholder:text-ink-subtle focus:ring-2 focus:ring-brand"
//               inputMode="email"
//               onChange={(event) => {
//                 setEmail(event.target.value);
//                 setError(null);
//               }}
//               placeholder="e.g. name@example.com"
//               type="email"
//               value={email}
//             />
//           </label>
//           <PasswordField
//             autoComplete="new-password"
//             label="Password"
//             onChange={setPassword}
//             placeholder="At least 8 characters"
//             value={password}
//           />
//           <PasswordField
//             autoComplete="new-password"
//             label="Confirm password"
//             onChange={setConfirmPassword}
//             placeholder="Re-enter password"
//             value={confirmPassword}
//           />
//         </div>
//         <ErrorMessage message={error} />
//         <Button
//           className="mt-6"
//           onClick={submit}
//         >
//         </Button>
//       </section>
//     </div>
//   );
// }
import { useState } from "react";
// import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { Button } from "../../../shared/components/Button";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { PasswordField } from "../components/auth/PasswordField";
import {
  isValidEmail,
  normalizeEmail,
  validateSignupPassword,
} from "../validation/email";
type EmailSignupPageProps = {
  onContinue: (email: string, password: string) => Promise<void>;
  onSuccessContinue: () => void;
};

export function EmailSignupPage({
  onContinue,
  onSuccessContinue,
}: EmailSignupPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  type SubmissionStatus = "idle" | "submitting" | "success" | "error";

  const [status, setStatus] = useState<SubmissionStatus>("idle");

  const submit = async () => {
    if (status === "submitting") return;

    const normalizedEmail = normalizeEmail(email);

    if (!isValidEmail(normalizedEmail)) {
      setError("Enter a valid email address.");
      setStatus("error");
      return;
    }

    const passwordError = validateSignupPassword(password);

    if (passwordError) {
      setError(passwordError);
      setStatus("error");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      setStatus("error");
      return;
    }

    setError(null);
    setStatus("submitting");

    try {
      await onContinue(normalizedEmail, password);

      setStatus("success");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Account creation failed. Please try again.",
      );
      setStatus("error");
    }
  };

  return (
    <div className="box-border grid min-h-dvh w-full min-w-0 flex-1 grid-cols-[minmax(0,1fr)] place-items-center px-4 py-10 sm:min-h-[calc(100dvh-24px)] sm:px-5 sm:py-14">
      <section className="box-border mx-auto w-full min-w-0 max-w-112.5 rounded-[18px] bg-surface-subtle p-6 shadow-card sm:p-10">
        <h1 className="text-[22px] font-medium tracking-[-0.04em] text-ink">
          Create account with email
        </h1>

        <p className="mt-2 text-[12px] text-ink-muted">
          Create your account, then complete your buyer profile.
        </p>

        <div className="mt-6 space-y-4">
          <label className="block text-[15px] text-ink">
            Email address
            <input
              autoComplete="email"
              className="mt-2 h-12 w-full rounded-control bg-white px-4 text-[15px] text-ink outline-none placeholder:text-ink-subtle focus:ring-2 focus:ring-brand"
              inputMode="email"
              onChange={(event) => {
                setEmail(event.target.value);
                setError(null);
              }}
              placeholder="e.g. name@example.com"
              type="email"
              value={email}
              disabled={status === "submitting"}
            />
          </label>

          <PasswordField
            autoComplete="new-password"
            label="Password"
            onChange={setPassword}
            placeholder="At least 8 characters"
            value={password}
          />

          <PasswordField
            autoComplete="new-password"
            label="Confirm password"
            onChange={setConfirmPassword}
            placeholder="Re-enter password"
            value={confirmPassword}
          />
        </div>

        {status === "error" && <ErrorMessage message={error} />}

        <Button
          className="mt-6"
          onClick={() => void submit()}
          disabled={status === "submitting" || status === "success"}
        >
          {status === "submitting" ? "Creating account…" : "Create account"}
        </Button>
      </section>

      {status === "success" && (
        <div className="fixed inset-0 z-60 grid place-items-center bg-black/40 px-4 py-6">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="signup-success-title"
            className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl"
          >
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-green-50">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-8 text-green-600"
              >
                <path
                  d="m5 12 4 4L19 6"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <h2
              id="signup-success-title"
              className="mt-5 text-xl font-semibold text-ink"
            >
              Account created successfully!
            </h2>

            <p className="mt-2 text-sm leading-6 text-ink-muted">
              Your account is ready. Continue to complete your buyer profile.
            </p>

            <Button className="mt-6" onClick={onSuccessContinue}>
              Continue
            </Button>
          </section>
        </div>
      )}
    </div>
  );
}
