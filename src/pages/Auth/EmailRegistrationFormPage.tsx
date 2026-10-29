import { PasswordInput } from "../../shared/components/PasswordInput";
import { useState } from "react";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { useLocation, useNavigate } from "react-router-dom";
import { useSendPhoneOtpMutation } from "../../api/auth.api";

export default function EmailRegistrationPage() {
  const navigate = useNavigate();

  const [sendPhoneOtp, { isLoading }] = useSendPhoneOtpMutation();
  const location = useLocation();

  const { registrationType } = location.state || {};

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  const handleContinue = async () => {
    setError("");

    if (!firstName.trim()) {
      setError("Please enter your first name.");
      return;
    }

    if (!lastName.trim()) {
      setError("Please enter your last name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (!password.trim()) {
      setError("Please create a password.");
      return;
    }
    if (!phone.trim()) {
      setError("Please enter your phone number.");
      return;
    }

    try {
      await sendPhoneOtp({
        phone: phone.trim(),
      }).unwrap();

      navigate("/auth/register/phone/verify", {
        state: {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          registrationType,
        },
      });
    } catch (err: any) {
      setError(
        err?.data?.message ||
          "Unable to send verification code. Please try again.",
      );
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
        {/* Heading */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Create your account
          </h1>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Enter your details to create your WhazzOnline account.
          </p>
        </div>

        {/* Form */}
        <div className="mt-8 space-y-5">
          {/* First name */}
          <div>
            <label className="text-sm font-medium text-gray-700">
              First name
            </label>

            <input
              type="text"
              value={firstName}
              onChange={(event) => {
                setFirstName(event.target.value);
                setError("");
              }}
              placeholder="Enter your first name"
              className="mt-2 h-12 w-full rounded-xl bg-gray-100 px-4 text-sm text-gray-900 outline-none transition focus:bg-white focus:ring-2 focus:ring-green-100"
            />
          </div>

          {/* Last name */}
          <div>
            <label className="text-sm font-medium text-gray-700">
              Last name
            </label>

            <input
              type="text"
              value={lastName}
              onChange={(event) => {
                setLastName(event.target.value);
                setError("");
              }}
              placeholder="Enter your last name"
              className="mt-2 h-12 w-full rounded-xl bg-gray-100 px-4 text-sm text-gray-900 outline-none transition focus:bg-white focus:ring-2 focus:ring-green-100"
            />
          </div>

          {/* Email */}
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>

            <input
              type="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError("");
              }}
              placeholder="Enter your email"
              className="mt-2 h-12 w-full rounded-xl bg-gray-100 px-4 text-sm text-gray-900 outline-none transition focus:bg-white focus:ring-2 focus:ring-green-100"
            />
          </div>
          {/* Password */}
          <div>
            <label className="text-sm font-medium text-gray-700">
              Password
            </label>

            <PasswordInput
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              placeholder="Create a password"
              className="mt-2 h-12 w-full rounded-xl bg-gray-100 px-4 text-sm text-gray-900 outline-none transition focus:bg-white focus:ring-2 focus:ring-green-100"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="text-sm font-medium text-gray-700">
              Phone number
            </label>

            <div className="mt-2 flex h-12 overflow-hidden rounded-xl bg-gray-100 focus-within:ring-2 focus-within:ring-green-100">
              <div className="flex items-center border-r border-gray-200 px-4 text-sm font-medium text-gray-600">
                +234
              </div>

              <input
                type="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setError("");
                }}
                placeholder="801 234 5678"
                className="min-w-0 flex-1 bg-transparent px-4 text-sm text-gray-900 outline-none placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Error */}
          {error && <p className="text-sm text-red-500">{error}</p>}

          {/* Continue */}
          <button
            type="button"
            disabled={isLoading}
            onClick={handleContinue}
            className="flex h-12 w-full items-center justify-center rounded-[50px] bg-[#27AE60] text-sm font-semibold text-white transition hover:bg-[#219653] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <LoadingSkeleton variant="inline" label="Sending code" />
            ) : (
              "Continue"
            )}
          </button>

          {/* Sign in */}
          <div className="text-center text-sm text-gray-500">
            Already have an account?
            <button
              type="button"
              onClick={() => navigate("/auth/login")}
              className="ml-1 font-semibold text-[#27AE60] hover:underline"
            >
              Sign In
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
