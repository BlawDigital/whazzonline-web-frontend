import { PasswordInput } from "../../shared/components/PasswordInput";
import {
  BriefcaseBusiness,
  Check,
  ShoppingBag,
  Store,
  UserRound,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useLoginMutation } from "../../api/auth.api";
import { useDispatch } from "react-redux";
import { setCredentials } from "../../store/authSlice";
import { accountDestination } from "../../features/onboarding/authDestination";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
type RegistrationType = "BUYER" | "SELLER" | "BUSINESS";
export default function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isLogin = location.pathname === "/auth/login";
  const dispatch = useDispatch();
  const [login, { isLoading: isLoginLoading }] = useLoginMutation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [registrationType, setRegistrationType] =
    useState<RegistrationType | null>(null);
  if (!isLogin) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
          {/* Logo / heading */}
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-900 text-white">
              <UserRound size={25} />
            </div>

            <h1 className="mt-5 text-2xl font-bold text-gray-900">
              Welcome to WhazzOnline
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Tell us how you plan to use WhazzOnline
            </p>
          </div>

          {/* Registration options */}
          <div className="mt-8 space-y-4">
            {/* Buy */}
            <button
              type="button"
              onClick={() => setRegistrationType("BUYER")}
              className={`relative w-full rounded-2xl border p-5 text-left transition ${
                registrationType === "BUYER"
                  ? "border-[#27AE60] bg-green-50 ring-2 ring-green-100"
                  : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    registrationType === "BUYER"
                      ? "bg-[#27AE60] text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <ShoppingBag size={21} />
                </div>

                <div className="pr-7">
                  <h2 className="font-semibold text-gray-900">I want to Buy</h2>

                  <p className="mt-1 text-sm leading-5 text-gray-500">
                    Shop from verified vendors across Africa with full buyer
                    protection and loyalty rewards.
                  </p>
                </div>
              </div>

              {registrationType === "BUYER" && (
                <div className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[#27AE60] text-white">
                  <Check size={15} strokeWidth={3} />
                </div>
              )}
            </button>

            {/* Sell */}
            <button
              type="button"
              onClick={() => setRegistrationType("SELLER")}
              className={`relative w-full rounded-2xl border p-5 text-left transition ${
                registrationType === "SELLER"
                  ? "border-[#27AE60] bg-green-50 ring-2 ring-green-100"
                  : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    registrationType === "SELLER"
                      ? "bg-[#27AE60] text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <Store size={21} />
                </div>

                <div className="pr-7">
                  <h2 className="font-semibold text-gray-900">
                    I want to Sell
                  </h2>

                  <p className="mt-1 text-sm leading-5 text-gray-500">
                    Set up your store and start selling through chat and the
                    WhazzOnline marketplace.
                  </p>
                </div>
              </div>

              {registrationType === "SELLER" && (
                <div className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[#27AE60] text-white">
                  <Check size={15} strokeWidth={3} />
                </div>
              )}
            </button>

            {/* Business */}
            <button
              type="button"
              onClick={() => setRegistrationType("BUSINESS")}
              className={`relative w-full rounded-2xl border p-5 text-left transition ${
                registrationType === "BUSINESS"
                  ? "border-[#27AE60] bg-green-50 ring-2 ring-green-100"
                  : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    registrationType === "BUSINESS"
                      ? "bg-[#27AE60] text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <BriefcaseBusiness size={21} />
                </div>

                <div className="pr-7">
                  <h2 className="font-semibold text-gray-900">
                    I have a business
                  </h2>

                  <p className="mt-1 text-sm leading-5 text-gray-500">
                    Run a full-featured branded store with advanced tools,
                    wholesale access, and priority support.
                  </p>
                </div>
              </div>

              {registrationType === "BUSINESS" && (
                <div className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-[#27AE60] text-white">
                  <Check size={15} strokeWidth={3} />
                </div>
              )}
            </button>
          </div>

          {/* Continue */}
          <button
            type="button"
            disabled={!registrationType}
            onClick={() => {
              if (!registrationType) return;
              // We'll use this selection in the next registration step.
              console.log("Registration type:", registrationType);
              navigate("/auth/register/method", {
                state: {
                  registrationType,
                },
              });
            }}
            className={`mt-6 h-12 w-full rounded-xl text-sm font-semibold text-white transition ${
              registrationType
                ? "bg-[#27AE60] hover:bg-[#219653]"
                : "cursor-not-allowed bg-gray-300"
            }`}
          >
            Continue
          </button>

          {/* Existing account */}
          <div className="mt-6 text-center text-sm text-gray-500">
            Already have an account?
            <button
              type="button"
              onClick={() => navigate("/auth/login")}
              className="ml-1 font-semibold text-[#27AE60] hover:underline"
            >
              Sign in
            </button>
          </div>

          {/* Back */}
          <button
            onClick={() => navigate(-1)}
            className="mt-6 text-center text-sm font-medium text-gray-500 hover:text-gray-900"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }
  {
    /* Login form */
  }
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5">
        {/* Logo / heading */}
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-900 text-white">
            <UserRound size={25} />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Welcome back
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Log in to continue to WhazzOnline
          </p>
        </div>

        {/* Login form */}
        <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>

            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setLoginError("");
              }}
              placeholder="Enter your email"
              autoComplete="email"
              className="mt-2 h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none transition focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div className="mt-5">
            <label className="text-sm font-medium text-gray-700">
              Password
            </label>

            <PasswordInput
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setLoginError("");
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
              className="mt-2 h-11 w-full rounded-xl border border-gray-200 px-4 text-sm outline-none transition focus:border-[#27AE60] focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={() => navigate("/auth/reset-password")}
              className="text-sm font-medium text-[#00000] hover:underline cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>
          {loginError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <p className="text-sm text-red-600">
                {Array.isArray(loginError) ? loginError[0] : loginError}
              </p>
            </div>
          )}

          <button
            type="button"
            disabled={isLoginLoading || !email.trim() || !password}
            onClick={async () => {
              setLoginError("");
              if (!email.trim() || !password) {
                setLoginError("Please enter your email and password.");
                return;
              }
              try {
                const response = await login({
                  email: email.trim(),
                  password,
                }).unwrap();
                dispatch(
                  setCredentials({
                    accessToken: response.accessToken,
                  }),
                );
                const redirectPath =
                  (
                    location.state as {
                      from?: {
                        pathname?: string;
                      };
                    } | null
                  )?.from?.pathname || "/";
                navigate(
                  accountDestination(response.user, { returnTo: redirectPath }),
                  {
                    replace: true,
                  },
                );
              } catch (error: any) {
                const message =
                  error?.data?.message ||
                  "Unable to log in. Please check your email and password.";
                setLoginError(Array.isArray(message) ? message[0] : message);
              }
            }}
            className="mt-6 h-12 w-full rounded-xl bg-[#27AE60] text-sm font-semibold text-white transition hover:bg-[#219653] disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {isLoginLoading ? (
              <LoadingSkeleton variant="inline" label="Logging in" />
            ) : (
              "Log in"
            )}
          </button>

          {/* Register */}
          <div className="mt-6 text-center text-sm text-gray-500">
            Don't have an account?
            <button
              type="button"
              onClick={() => navigate("/auth/register")}
              className="ml-1 font-semibold text-[#27AE60] hover:underline"
            >
              Create account
            </button>
          </div>
        </div>

        {/* Back */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mt-6 text-center text-sm font-medium text-gray-500 hover:text-gray-900"
        >
          Go back
        </button>
      </div>
    </div>
  );
}
