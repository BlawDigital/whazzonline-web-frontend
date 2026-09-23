import { useState } from "react";

import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { Button } from "../../../shared/components/Button";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { TextLink } from "../../../shared/components/TextLink";
import { useSendPhoneOtpMutation } from "../api/authApi";
import { formatPhoneInput, isValidPhone, NIGERIA_DIAL_CODE, toInternationalPhone } from "../utils/phone";

type PhoneEntryPageProps = {
  initialPhone: string;
  onContinue: (phone: string) => void;
  onSignIn: () => void;
};

export function PhoneEntryPage({ initialPhone, onContinue, onSignIn }: PhoneEntryPageProps) {
  const [phone, setPhone] = useState(initialPhone);
  const [error, setError] = useState<string | null>(null);
  const [sendOtp, { isLoading }] = useSendPhoneOtpMutation();

  const submit = async () => {
    const internationalPhone = toInternationalPhone(phone);
    try {
      await sendOtp({ phone: internationalPhone }).unwrap();
      onContinue(internationalPhone);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Unable to send the verification code. Please try again."));
    }
  };

  return (
    <div className="grid min-h-[100dvh] flex-1 place-items-center px-5 py-14 sm:min-h-[calc(100dvh-24px)]">
      <section className="w-full max-w-[450px] rounded-[18px] bg-white p-8 shadow-card sm:p-10">
        <h1 className="text-[22px] font-medium tracking-[-0.04em] text-ink">What&apos;s your phone number?</h1>
        <p className="mt-2 text-[10px] leading-relaxed text-ink-muted">
          Your phone number is your Whazzonline identity. We&apos;ll send a quick verification code to confirm it&apos;s you.
        </p>

        <label className="mt-6 block text-[9px] text-ink" htmlFor="phone">Work Phone</label>
        <div className="mt-2 flex h-12 items-center rounded-control bg-surface-subtle px-3 focus-within:ring-2 focus-within:ring-brand">
          <span aria-hidden="true" className="text-sm">🇳🇬</span>
          <span className="ml-2 border-r border-surface-muted pr-3 text-[10px] text-ink-muted">{NIGERIA_DIAL_CODE}</span>
          <input
            autoComplete="tel-national"
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-[11px] text-ink outline-none placeholder:text-ink-subtle"
            id="phone"
            inputMode="tel"
            onChange={(event) => {
              setError(null);
              setPhone(formatPhoneInput(event.target.value));
            }}
            placeholder="0122 287 455"
            value={phone}
          />
        </div>

        <div className="mt-3 rounded-control bg-surface-subtle px-4 py-3 text-[9px] leading-relaxed text-ink-muted">
          We will never share your number with vendors or third parties without your consent.
        </div>
        <ErrorMessage message={error} />
        <Button className="mt-6" disabled={!isValidPhone(phone) || isLoading} onClick={() => void submit()}>
          {isLoading ? "Sending..." : "Continue"}
        </Button>
        <p className="mt-5 text-center text-[9px] text-ink">
          Already have an account? <TextLink onClick={onSignIn}>Sign In</TextLink>
        </p>
      </section>
    </div>
  );
}
