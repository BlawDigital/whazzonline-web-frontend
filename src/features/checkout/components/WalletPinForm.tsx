import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import {
  useSaveWalletPinMutation,
  useWalletChallengeMutation,
  useWalletStateQuery,
} from "../../invoices/merchantOrderApi";

export function WalletPinForm({
  userId,
  onDone,
}: {
  userId: string;
  onDone: () => void;
}) {
  const id = useId();
  const submitLock = useRef(false);
  const [channel, setChannel] = useState<"email" | "phone">("email");
  const [challenge, setChallenge] = useState<{
    challengeId: string;
    destination: string;
  }>();
  const [code, setCode] = useState("");
  const [pin, setPin] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [visible, setVisible] = useState({ pin: false, confirmation: false });
  const [error, setError] = useState("");
  const [request, requestState] = useWalletChallengeMutation();
  const [save, saveState] = useSaveWalletPinMutation();
  const wallet = useWalletStateQuery(userId, {
    skip: !userId,
    refetchOnMountOrArgChange: true,
  });
  const channels = wallet.data?.verificationChannels ?? [];
  const selectedChannel = channels.includes(channel) ? channel : channels[0];
  const firstSetup = wallet.data?.pinConfigured === false;
  const enteringPin = firstSetup || !!challenge;
  const busy =
    requestState.isLoading || saveState.isLoading || wallet.isFetching;
  const mismatch =
    confirmation.length === 4 && pin.length === 4 && pin !== confirmation;
  const canSubmit =
    !busy &&
    !!wallet.data &&
    (enteringPin
      ? pin.length === 4 &&
        confirmation === pin &&
        (firstSetup || code.length === 6)
      : !!selectedChannel);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit || submitLock.current) return;
    submitLock.current = true;
    setError("");
    try {
      if (!firstSetup && !challenge) {
        setChallenge(
          await request({ userId, channel: selectedChannel! }).unwrap(),
        );
      } else {
        await save({
          userId,
          ...(firstSetup ? {} : { challengeId: challenge!.challengeId, code }),
          pin,
        }).unwrap();
        setPin("");
        setConfirmation("");
        setCode("");
        onDone();
      }
    } catch (cause) {
      setError(
        getApiErrorMessage(
          cause,
          "Unable to update your wallet PIN. Please try again.",
        ),
      );
    } finally {
      submitLock.current = false;
    }
  }

  if (!wallet.data && wallet.isFetching)
    return (
      <section
        aria-label="Loading wallet PIN settings"
        aria-busy="true"
        className="w-full min-w-0 rounded-2xl border border-gray-200 bg-white p-5 sm:p-8"
      >
        <p role="status" className="text-sm text-gray-600">
          Loading wallet PIN settings…
        </p>
        <div
          aria-hidden="true"
          className="mt-6 space-y-5 motion-safe:animate-pulse"
        >
          <div className="h-6 w-2/3 rounded bg-gray-100" />
          <div className="h-14 rounded-xl bg-gray-100" />
          <div className="h-14 rounded-xl bg-gray-100" />
        </div>
      </section>
    );
  if (!wallet.data)
    return (
      <section className="w-full rounded-2xl border border-gray-200 bg-white p-5 sm:p-8">
        <h2 className="text-lg font-semibold">Wallet PIN settings</h2>
        <p role="alert" className="mt-3 text-sm leading-6 text-gray-600">
          We couldn't load your wallet. Please try again.
        </p>
        <button
          type="button"
          disabled={wallet.isFetching}
          onClick={() => void wallet.refetch()}
          className="mt-5 min-h-12 rounded-full bg-[#085e55] px-6 text-sm font-semibold text-white disabled:opacity-50"
        >
          Try again
        </button>
      </section>
    );

  return (
    <form
      onSubmit={(event) => void submit(event)}
      aria-labelledby={`${id}-title`}
      aria-busy={busy}
      className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#e5ece9] bg-white shadow-[0_4px_24px_#085e5505] sm:rounded-3xl"
    >
      <div className="border-b border-[#e5ece9] bg-[#f3faf7] p-5 sm:p-8">
        <div className="flex items-start gap-3 sm:gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#085e55] text-white sm:size-12">
            <LockKeyhole size={23} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id={`${id}-title`}
              className="text-xl font-semibold leading-7 tracking-tight text-[#163a31] sm:text-2xl"
            >
              {firstSetup ? "Set your wallet PIN" : "Change your wallet PIN"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#596b63]">
              {firstSetup
                ? "Choose a four-digit PIN to approve payments from your wallet."
                : "Verify your account, then choose a new four-digit PIN."}
            </p>
          </div>
        </div>
        {!firstSetup && (
          <ol
            aria-label="PIN reset steps"
            className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs sm:text-sm"
          >
            {["Verify account", "Set new PIN"].map((label, index) => (
              <li
                key={label}
                aria-current={
                  (challenge ? index === 1 : index === 0) ? "step" : undefined
                }
                className={`flex items-center gap-2 ${challenge || index === 0 ? "font-medium text-[#085e55]" : "text-[#7f8a84]"}`}
              >
                <span
                  className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold ${challenge || index === 0 ? "bg-[#085e55] text-white" : "bg-[#e2eae6]"}`}
                >
                  {index + 1}
                </span>
                {label}
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="space-y-6 p-5 sm:p-8">
        {!enteringPin ? (
          <fieldset disabled={busy} className="min-w-0">
            <legend className="text-sm font-medium text-[#253d33]">
              Send a verification code by
            </legend>
            <div className="mt-3 grid min-w-0 grid-cols-1 gap-3 min-[380px]:grid-cols-2">
              {channels.map((value) => {
                const selected = selectedChannel === value;
                const Icon = value === "email" ? Mail : Phone;
                return (
                  <label
                    key={value}
                    className={`flex min-h-14 min-w-0 cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition focus-within:ring-2 focus-within:ring-[#085e55]/30 ${selected ? "border-[#085e55] bg-[#f3faf7] text-[#085e55]" : "border-gray-200 text-gray-600 hover:bg-gray-50"}`}
                  >
                    <input
                      type="radio"
                      name={`${id}-channel`}
                      value={value}
                      checked={selected}
                      onChange={() => {
                        setChannel(value);
                        setError("");
                      }}
                      className="size-4 shrink-0 accent-[#085e55]"
                    />
                    <Icon size={18} className="shrink-0" aria-hidden="true" />
                    <span>{value === "email" ? "Email" : "Phone number"}</span>
                  </label>
                );
              })}
            </div>
            {!channels.length && (
              <p className="mt-3 text-sm leading-6 text-gray-600">
                Add an email address or phone number in{" "}
                <Link
                  to="/profile"
                  className="font-medium text-[#085e55] underline underline-offset-4"
                >
                  profile settings
                </Link>{" "}
                to reset your PIN.
              </p>
            )}
          </fieldset>
        ) : (
          <>
            {!firstSetup && challenge && (
              <div className="min-w-0">
                <p className="mb-5 rounded-xl bg-[#f3faf7] px-4 py-3 text-sm leading-6 text-[#426252]">
                  Verification code sent to{" "}
                  <span className="break-all font-medium">
                    {challenge.destination}
                  </span>
                  .
                </p>
                <label
                  htmlFor={`${id}-code`}
                  className="block text-sm font-medium text-[#253d33]"
                >
                  Verification code
                </label>
                <input
                  id={`${id}-code`}
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  placeholder="Enter 6-digit code"
                  disabled={busy}
                  onChange={(event) => {
                    setCode(event.target.value.replace(/\D/g, ""));
                    setError("");
                  }}
                  className="mt-2 min-h-14 w-full min-w-0 rounded-xl border border-gray-200 bg-[#fafcfb] px-4 text-base text-gray-900 outline-none placeholder:text-sm placeholder:text-gray-400 focus:border-[#085e55] focus:ring-2 focus:ring-[#085e55]/15 disabled:opacity-60"
                />
              </div>
            )}
            <div className="grid min-w-0 gap-5">
              {(
                [
                  {
                    key: "pin",
                    label: firstSetup ? "Wallet PIN" : "New PIN",
                    value: pin,
                    set: setPin,
                    placeholder: "Enter 4-digit PIN",
                  },
                  {
                    key: "confirmation",
                    label: "Confirm PIN",
                    value: confirmation,
                    set: setConfirmation,
                    placeholder: "Re-enter your PIN",
                  },
                ] as const
              ).map((field) => (
                <div key={field.key} className="min-w-0">
                  <label
                    htmlFor={`${id}-${field.key}`}
                    className="block text-sm font-medium text-[#253d33]"
                  >
                    {field.label}
                  </label>
                  <div
                    className={`mt-2 flex min-h-14 min-w-0 items-center overflow-hidden rounded-xl border bg-[#fafcfb] transition focus-within:border-[#085e55] focus-within:ring-2 focus-within:ring-[#085e55]/15 ${field.key === "confirmation" && mismatch ? "border-red-400" : "border-gray-200"}`}
                  >
                    <input
                      id={`${id}-${field.key}`}
                      required
                      type={visible[field.key] ? "text" : "password"}
                      inputMode="numeric"
                      autoComplete="new-password"
                      pattern="[0-9]{4}"
                      maxLength={4}
                      value={field.value}
                      placeholder={field.placeholder}
                      disabled={busy}
                      aria-invalid={
                        (field.key === "confirmation" && mismatch) || undefined
                      }
                      aria-describedby={
                        field.key === "confirmation" && mismatch
                          ? `${id}-mismatch`
                          : `${id}-hint`
                      }
                      onChange={(event) => {
                        field.set(event.target.value.replace(/\D/g, ""));
                        setError("");
                      }}
                      className="min-h-14 w-full min-w-0 flex-1 border-0 bg-transparent px-4 text-lg tracking-[0.25em] text-gray-900 outline-none placeholder:text-sm placeholder:tracking-normal placeholder:text-gray-400 disabled:opacity-60"
                    />
                    <button
                      type="button"
                      aria-label={`${visible[field.key] ? "Hide" : "Show"} ${field.label.toLowerCase()}`}
                      aria-controls={`${id}-${field.key}`}
                      aria-pressed={visible[field.key]}
                      onClick={() =>
                        setVisible((current) => ({
                          ...current,
                          [field.key]: !current[field.key],
                        }))
                      }
                      className="mr-1 grid min-h-12 min-w-12 shrink-0 place-items-center rounded-lg text-[#607168] hover:bg-[#e9f2ed] focus-visible:outline-2 focus-visible:outline-[#085e55]"
                    >
                      {visible[field.key] ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <p id={`${id}-hint`} className="text-xs leading-5 text-gray-500">
              Use four numbers and enter the same PIN in both fields.
            </p>
            {mismatch && (
              <p
                id={`${id}-mismatch`}
                role="status"
                className="text-sm text-red-600"
              >
                Your PINs don't match. Check and try again.
              </p>
            )}
          </>
        )}

        {error && (
          <p
            role="alert"
            className="break-words rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
          >
            {error}
          </p>
        )}
        {wallet.isError && (
          <p role="alert" className="text-sm leading-6 text-red-700">
            Unable to refresh your wallet.{" "}
            <button
              type="button"
              onClick={() => void wallet.refetch()}
              className="min-h-11 font-medium underline"
            >
              Try again
            </button>
          </p>
        )}
        <div className="space-y-3 border-t border-[#edf0ee] pt-6">
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#085e55] px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#064c44] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#085e55] disabled:cursor-not-allowed disabled:bg-[#dbe6df] disabled:text-[#718077] sm:text-base"
          >
            <ShieldCheck size={18} aria-hidden="true" />
            {busy
              ? saveState.isLoading
                ? "Saving PIN…"
                : "Please wait…"
              : enteringPin
                ? firstSetup
                  ? "Set wallet PIN"
                  : "Save new PIN"
                : "Send verification code"}
          </button>
          {challenge && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                setChallenge(undefined);
                setCode("");
                setPin("");
                setConfirmation("");
                setError("");
              }}
              className="min-h-11 w-full rounded-full px-4 text-sm font-medium text-[#085e55] hover:bg-[#f3faf7] disabled:opacity-50"
            >
              Request another code
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
