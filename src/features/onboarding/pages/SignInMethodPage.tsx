import { Mail, Phone } from "lucide-react";
import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "../../../shared/components/Button";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { TextLink } from "../../../shared/components/TextLink";
import { SocialAuthButton } from "../components/auth/SocialAuthButton";
import {
  AppleIcon,
  FacebookIcon,
  GoogleIcon,
} from "../components/auth/SocialIcons";
type SignInMethodPageProps = {
  onGuest: () => void;
  onEmail: () => void;
  onPhone: () => void;
  onSignUp: () => void;
};
export function SignInMethodPage({
  onGuest,
  onEmail,
  onPhone,
  onSignUp,
}: SignInMethodPageProps) {
  const [message, setMessage] = useState<string | null>(null);
  const location = useLocation();
  const unavailable = () =>
    setMessage(
      "This sign-in option will be available soon. Please use your phone for now.",
    );
  return (
    <div className="grid min-h-dvh w-full min-w-0 flex-1 grid-cols-[minmax(0,1fr)] place-items-center px-4 py-8 sm:min-h-[calc(100dvh-24px)] sm:px-5 sm:py-14">
      <section className="w-full min-w-0 max-w-102.5 rounded-[18px] bg-surface-subtle p-5 shadow-card sm:p-10">
        <h1 className="text-[22px] font-medium tracking-[-0.04em] text-ink">
          Welcome back.
        </h1>
        <p className="mt-2 text-[15px] text-ink-muted">
          How would you like to sign in?
        </p>
        {(location.state as { loginRequired?: boolean } | null)
          ?.loginRequired && (
          <p
            role="status"
            className="mt-3 rounded-xl bg-green-50 p-3 text-sm text-[#085E55]"
          >
            Please sign in to continue. You can keep browsing as a guest.
          </p>
        )}

        <div className="mt-5 space-y-3">
          <SocialAuthButton
            icon={<GoogleIcon />}
            label="Google"
            onClick={unavailable}
          />
          <SocialAuthButton
            icon={<AppleIcon />}
            label="Apple"
            onClick={unavailable}
          />
          <SocialAuthButton
            icon={<FacebookIcon />}
            label="Facebook"
            onClick={unavailable}
          />
        </div>

        <div className="my-4 flex items-center gap-3 text-[9px] text-ink-muted">
          <span className="h-px flex-1 bg-surface-muted" />
          Or
          <span className="h-px flex-1 bg-surface-muted" />
        </div>

        <Button onClick={onEmail}>
          <Mail className="mr-2 h-3.5 w-3.5" /> Email
        </Button>
        <Button className="mt-3" onClick={onPhone}>
          <Phone className="mr-2 h-3.5 w-3.5" /> Phone
        </Button>
        <Button className="mt-3" onClick={onGuest} variant="brand">
          Continue as a guest
        </Button>
        <ErrorMessage message={message} />

        <p className="mx-auto mt-5 max-w-72.5 text-center text-[12px] leading-relaxed text-ink-muted">
          By continuing, you agree to our <TextLink>Terms of Use</TextLink> and{" "}
          <TextLink>Privacy Policy</TextLink>.
        </p>
        <p className="mt-5 text-center text-[12px] text-ink">
          Do not have an account?{" "}
          <TextLink onClick={onSignUp}>Sign up</TextLink>
        </p>
      </section>
    </div>
  );
}
