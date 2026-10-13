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
  onContinue: (email: string, password: string) => void;
};

export function EmailSignupPage({ onContinue }: EmailSignupPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = () => {
    const normalizedEmail = normalizeEmail(email);

    if (!isValidEmail(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }

    const passwordError = validateSignupPassword(password);

    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setError(null);

    onContinue(normalizedEmail, password);
  };

  return (
    <div className="grid min-h-dvh flex-1 place-items-center px-5 py-14 sm:min-h-[calc(100dvh-24px)]">
      <section className="w-full max-w-112.5 rounded-[18px] bg-surface-subtle p-8 shadow-card sm:p-10">
        <h1 className="text-[22px] font-medium tracking-[-0.04em] text-ink">
          Create account with email
        </h1>

        <p className="mt-2 text-[10px] text-ink-muted">
          Create your account, then complete your buyer profile.
        </p>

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

        <ErrorMessage message={error} />

        <Button
          className="mt-6"
          onClick={submit}
        >
          Continue
        </Button>
      </section>
    </div>
  );
}