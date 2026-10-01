import { SiApple, SiFacebook } from "react-icons/si";
import { Mail, Phone } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

export default function RegistrationMethodPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { registrationType } = location.state || {};
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
        {/* Heading */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">
            Create your account
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            How would you like to sign up?
          </p>
        </div>

        {/* Sign-up methods */}
        <div className="mt-8 space-y-3">
          {/* Google */}
          <button
            type="button"
            onClick={() => {
              // Google authentication will go here
            }}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-[50px] border border-gray-200 bg-white text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            <GoogleLogo size={19} />
            Google
          </button>

          {/* Apple */}
          <button
            type="button"
            onClick={() => {
              // Apple authentication will go here
            }}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-[50px] border border-gray-200 bg-white text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            <SiApple size={19} />
            Apple
          </button>

          {/* Facebook */}
          <button
            type="button"
            onClick={() => {
              // Facebook authentication will go here
            }}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-[50px] border border-gray-200 bg-white text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            <SiFacebook size={19} color="blue" />
            Facebook
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 py-2">
            <div className="h-px flex-1 bg-gray-200" />

            <span className="text-xs font-medium text-gray-400">OR</span>

            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <button
            type="button"
            onClick={() =>
              navigate("/auth/register/email", { state: { registrationType } })
            }
            className="flex h-12 w-full items-center justify-center gap-3 rounded-[50px] border border-gray-200 bg-white text-sm font-semibold text-gray-800 transition hover:bg-gray-50 cursor-pointer"
          >
            <Mail size={19} />
            Email
          </button>
          {/* Phone */}
          <button
            type="button"
            onClick={() => navigate("/auth/register/phone/verify")}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-[50px] bg-[#000000] text-sm font-semibold text-white transition hover:bg-[#219653] cursor-pointer"
          >
            <Phone size={19} />
            Phone
          </button>
        </div>

        {/* Guest */}
        <button
          type="button"
          onClick={() => navigate("/vendors")}
          className="mt-6 h-12 w-full rounded-[50px] border border-gray-200 bg-[#27AE60] text-sm font-semibold text-white transition hover:bg-gray-50 cursor-pointer"
        >
          Continue as a guest
        </button>

        {/* Terms */}
        <p className="mt-6 text-center text-xs leading-5 text-gray-400">
          By continuing, you agree to our{" "}
          <button
            type="button"
            className="font-medium text-gray-600 hover:underline"
          >
            Terms of Use
          </button>{" "}
          and{" "}
          <button
            type="button"
            className="font-medium text-gray-600 hover:underline cursor-pointer"
          >
            Privacy Policy
          </button>
          .
        </p>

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
export function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M21.805 12.23c0-.79-.07-1.55-.2-2.28H12v4.32h5.49a4.69 4.69 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.05-4.4 3.05-7.68Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.3-2.56c-.91.61-2.07.98-3.46.98-2.66 0-4.92-1.8-5.73-4.22H2.86v2.64A10.2 10.2 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.27 13.73A6.13 6.13 0 0 1 5.95 12c0-.6.11-1.19.32-1.73V7.63H2.86A10.02 10.02 0 0 0 1.8 12c0 1.61.39 3.13 1.06 4.37l3.41-2.64Z"
        fill="#FBBC05"
      />
      <path
        d="M12 6.05c1.5 0 2.84.52 3.9 1.54l2.92-2.92C17.06 2.99 14.76 2 12 2a10.2 10.2 0 0 0-9.14 5.63l3.41 2.64C7.08 7.85 9.34 6.05 12 6.05Z"
        fill="#EA4335"
      />
    </svg>
  );
}
