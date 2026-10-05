// import { ChevronDown } from "lucide-react";
// import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
// import { useState } from "react";

// import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
// import { Button } from "../../../shared/components/Button";
// import { ErrorMessage } from "../../../shared/components/ErrorMessage";
// import { TextLink } from "../../../shared/components/TextLink";
// import { useSendPhoneOtpMutation } from "../../../api/auth.api";
// import { CountryPicker } from "../components/auth/CountryPicker";
// import { getCountryByIso, getFlagUrl } from "../data/countries";
// import {
//   formatPhoneInput,
//   isValidPhone,
//   toInternationalPhone,
// } from "../utils/phone";

// type PhoneEntryPageProps = {
//   initialPhone: string;
//   onContinue: (phone: string) => void;
//   onSignIn: () => void;
// };

// export function PhoneEntryPage({
//   initialPhone,
//   onContinue,
//   onSignIn,
// }: PhoneEntryPageProps) {
//   const [phone, setPhone] = useState(initialPhone);
//   const [country, setCountry] = useState(() => getCountryByIso("NG"));
//   const [pickerVisible, setPickerVisible] = useState(false);
//   const [hasBlurred, setHasBlurred] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [sendOtp, { isLoading }] = useSendPhoneOtpMutation();

//   const submit = async () => {
//     const internationalPhone = toInternationalPhone(phone, country.iso);
//     try {
//       await sendOtp({ phone: internationalPhone }).unwrap();
//       onContinue(internationalPhone);
//     } catch (requestError) {
//       setError(
//         getApiErrorMessage(
//           requestError,
//           "We could not send the verification code. Check the number and try again.",
//         ),
//       );
//     }
//   };

//   return (
//     <div className="grid min-h-[100dvh] flex-1 place-items-center px-5 py-14 sm:min-h-[calc(100dvh-24px)]">
//       <section className="w-full max-w-[450px] rounded-[18px] bg-white p-8 shadow-card sm:p-10">
//         <h1 className="text-[22px] font-medium tracking-[-0.04em] text-ink">
//           What&apos;s your phone number?
//         </h1>
//         <p className="mt-2 text-[10px] leading-relaxed text-ink-muted">
//           Your phone number is your Whazzonline identity. We&apos;ll send a
//           quick verification code to confirm it&apos;s you.
//         </p>

//         <label
//           className="mt-6 block text-sm font-medium text-ink"
//           htmlFor="phone"
//         >
//           Phone number
//         </label>
//         <div className="mt-2 flex h-12 items-center rounded-control border border-[#89929d] bg-white px-3 shadow-sm focus-within:border-[#14854b] focus-within:ring-2 focus-within:ring-[#27AE60]/30">
//           <button
//             aria-label={`Change country, currently ${country.name}`}
//             className="flex h-9 items-center gap-2 border-r border-surface-muted pr-3"
//             onClick={() => setPickerVisible(true)}
//             type="button"
//           >
//             <img
//               alt=""
//               className="h-[16px] w-6 rounded-[2px] object-cover"
//               src={getFlagUrl(country.iso)}
//             />
//             <span className="text-sm text-[#36414c]">{country.dialCode}</span>
//             <ChevronDown className="h-3 w-3 text-ink-muted" />
//           </button>
//           <input
//             autoComplete="tel-national"
//             className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-[#17212b] outline-none placeholder:text-[#59636f]"
//             id="phone"
//             inputMode="tel"
//             onChange={(event) => {
//               setError(null);
//               setPhone(formatPhoneInput(event.target.value, country.iso));
//             }}
//             onBlur={() => setHasBlurred(true)}
//             placeholder="0122 287 455"
//             value={phone}
//           />
//         </div>

//         {hasBlurred && phone && !isValidPhone(phone, country.iso) ? (
//           <p className="mt-2 text-[9px] text-red-600" role="alert">
//             Enter a valid {country.name} phone number.
//           </p>
//         ) : null}

//         <div className="mt-3 rounded-control bg-surface-subtle px-4 py-3 text-[9px] leading-relaxed text-ink-muted">
//           We will never share your number with vendors or third parties without
//           your consent.
//         </div>
//         <ErrorMessage message={error} />
//         <Button
//           className="mt-6"
//           disabled={!isValidPhone(phone, country.iso) || isLoading}
//           onClick={() => void submit()}
//         >
//           {isLoading ? (
//             <LoadingSkeleton variant="inline" label="Sending code" />
//           ) : (
//             "Continue"
//           )}
//         </Button>
//         <p className="mt-5 text-center text-[9px] text-ink">
//           Already have an account?{" "}
//           <TextLink onClick={onSignIn}>Sign In</TextLink>
//         </p>
//       </section>
//       {pickerVisible ? (
//         <CountryPicker
//           onClose={() => setPickerVisible(false)}
//           onSelect={(nextCountry) => {
//             setCountry(nextCountry);
//             setPhone("");
//             setHasBlurred(false);
//             setError(null);
//             setPickerVisible(false);
//           }}
//           selectedCountry={country}
//         />
//       ) : null}
//     </div>
//   );
// }


import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { Button } from "../../../shared/components/Button";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { TextLink } from "../../../shared/components/TextLink";
import { useSendPhoneOtpMutation } from "../../../api/auth.api";
import { CountryPicker } from "../components/auth/CountryPicker";
import { getCountryByIso, getFlagUrl } from "../data/countries";
import {
  formatPhoneInput,
  isValidPhone,
  toInternationalPhone,
} from "../utils/phone";

type PhoneEntryPageProps = {
  initialPhone: string;
  onContinue: (phone: string) => void;
  onSignIn: () => void;
  sendOtp?: boolean;
};

export function PhoneEntryPage({
  initialPhone,
  onContinue,
  onSignIn,
  sendOtp = true,
}: PhoneEntryPageProps) {
  const [phone, setPhone] = useState(initialPhone);
  const [country, setCountry] = useState(() => getCountryByIso("NG"));
  const [pickerVisible, setPickerVisible] = useState(false);
  const [hasBlurred, setHasBlurred] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sendPhoneOtp, { isLoading }] = useSendPhoneOtpMutation();

  const submit = async () => {
    const internationalPhone = toInternationalPhone(phone, country.iso);

    // Temporary registration bypass:
    // do not send or require an OTP during signup.
    if (!sendOtp) {
      onContinue(internationalPhone);
      return;
    }

    // Normal sign-in flow:
    // send the OTP before continuing to verification.
    try {
      await sendPhoneOtp({ phone: internationalPhone }).unwrap();
      onContinue(internationalPhone);
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "We could not send the verification code. Check the number and try again.",
        ),
      );
    }
  };

  return (
    <div className="grid min-h-dvh flex-1 place-items-center px-5 py-14 sm:min-h-[calc(100dvh-24px)]">
      <section className="w-full max-w-112.5 rounded-[18px] bg-white p-8 shadow-card sm:p-10">
        <h1 className="text-[22px] font-medium tracking-[-0.04em] text-ink">
          What's your phone number?
        </h1>

        <p className="mt-2 text-[10px] leading-relaxed text-ink-muted">
          {sendOtp
            ? "Your phone number is your Whazzonline identity. We'll send a quick verification code to confirm it's you."
            : "Your phone number is your Whazzonline identity."}
        </p>

        <label
          className="mt-6 block text-sm font-medium text-ink"
          htmlFor="phone"
        >
          Phone number
        </label>

        <div className="mt-2 flex h-12 items-center rounded-control border border-[#89929d] bg-white px-3 shadow-sm focus-within:border-[#14854b] focus-within:ring-2 focus-within:ring-[#27AE60]/30">
          <button
            aria-label={`Change country, currently ${country.name}`}
            className="flex h-9 items-center gap-2 border-r border-surface-muted pr-3"
            onClick={() => setPickerVisible(true)}
            type="button"
          >
            <img
              alt=""
              className="h-4 w-6 rounded-xs object-cover"
              src={getFlagUrl(country.iso)}
            />

            <span className="text-sm text-[#36414c]">
              {country.dialCode}
            </span>

            <ChevronDown className="h-3 w-3 text-ink-muted" />
          </button>

          <input
            autoComplete="tel-national"
            className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-[#17212b] outline-none placeholder:text-[#59636f]"
            id="phone"
            inputMode="tel"
            onChange={(event) => {
              setError(null);
              setPhone(formatPhoneInput(event.target.value, country.iso));
            }}
            onBlur={() => setHasBlurred(true)}
            placeholder="0122 287 455"
            value={phone}
          />
        </div>

        {hasBlurred && phone && !isValidPhone(phone, country.iso) ? (
          <p className="mt-2 text-[9px] text-red-600" role="alert">
            Enter a valid {country.name} phone number.
          </p>
        ) : null}

        <div className="mt-3 rounded-control bg-surface-subtle px-4 py-3 text-[9px] leading-relaxed text-ink-muted">
          We will never share your number with vendors or third parties
          without your consent.
        </div>

        <ErrorMessage message={error} />

        <Button
          className="mt-6"
          disabled={!isValidPhone(phone, country.iso) || isLoading}
          onClick={() => void submit()}
        >
          {isLoading ? (
            <LoadingSkeleton variant="inline" label="Sending code" />
          ) : (
            "Continue"
          )}
        </Button>

        <p className="mt-5 text-center text-[9px] text-ink">
          Already have an account?{" "}
          <TextLink onClick={onSignIn}>Sign In</TextLink>
        </p>
      </section>

      {pickerVisible ? (
        <CountryPicker
          onClose={() => setPickerVisible(false)}
          onSelect={(nextCountry) => {
            setCountry(nextCountry);
            setPhone("");
            setHasBlurred(false);
            setError(null);
            setPickerVisible(false);
          }}
          selectedCountry={country}
        />
      ) : null}
    </div>
  );
}
