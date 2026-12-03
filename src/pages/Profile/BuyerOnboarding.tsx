import { useEffect, useRef, useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";
import {
  useGetCurrentUserQuery,
  useUpdateProfileMutation,
  useRequestEmailChangeMutation,
  useConfirmEmailChangeMutation,
  useLazyGetMyInterestsQuery,
  useUploadAvatarMutation,
} from "../../api/auth.api";
import locations from "../../features/seller/data/locations.json";
import ProgressDots from "../../features/onboarding/components/visuals/ProgressDots";
import avatar from "../../assets/images/avatar.png";
import { BrandLogo } from "../../components/branding/BrandLogo";

const paths = [
  "/profile/complete",
  "/profile/complete/2",
  "/profile/complete/4",
  "/profile/complete/3",
  "/profile/complete/5",
];
function errorMessage(error: unknown) {
  const message = (error as { data?: { message?: string | string[] } })?.data
    ?.message;
  return Array.isArray(message)
    ? message.join(" ")
    : message || "We couldn't save your changes. Please try again.";
}
function LocationPicker({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState("");
  return (
    <label className="mt-5 block text-sm sm:mt-5.5 [&_input]:mt-2.5 [&_input]:min-h-14 [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-[10px] [&_input]:border-0 [&_input]:bg-[#fafafa] [&_input]:px-3 [&_input]:py-3.5 [&_input]:text-base [&_input]:outline-offset-3">
      {label}
      <button
        type="button"
        className="mt-2.5 flex min-h-14 w-full min-w-0 items-center justify-between gap-3 rounded-[10px] border-0 bg-[#fafafa] px-3 py-3.5 text-left text-base outline-offset-3 disabled:opacity-50"
        disabled={disabled}
        aria-label={`Choose ${label.toLowerCase()}`}
        onClick={() => {
          setSearch("");
          dialog.current?.showModal();
        }}
      >
        <span>{value || "Select"}</span>
        <ChevronDown size={18} />
      </button>
      <dialog
        ref={dialog}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[min(420px,calc(100vw-32px))] rounded-[20px] border border-[#eee] bg-white p-6 shadow-[0_10px_50px_#0002] backdrop:bg-black/40"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="flex items-center justify-between gap-4 [&_h2]:text-lg [&_h2]:font-medium [&_button]:grid [&_button]:min-h-11 [&_button]:min-w-11 [&_button]:place-items-center">
          <h2>Choose {label.toLowerCase()}</h2>
          <button
            type="button"
            aria-label="Close location picker"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <div className="my-5 flex items-center gap-3 rounded-xl bg-[#f4f4f4] px-3.5 py-2.5 [&_input]:h-8 [&_input]:w-full [&_input]:min-w-0 [&_input]:bg-transparent [&_input]:text-base">
          <Search size={20} />
          <input
            aria-label={`Search ${label.toLowerCase()}`}
            placeholder={`Search ${label.toLowerCase()}`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="max-h-[min(400px,50dvh)] overflow-auto [&_button]:flex [&_button]:min-h-13.5 [&_button]:w-full [&_button]:items-center [&_button]:justify-between [&_button]:border-b [&_button]:border-[#eee] [&_button]:py-3 [&_button]:text-left [&_button]:text-base">
          {options
            .filter((option) =>
              option.toLowerCase().includes(search.toLowerCase()),
            )
            .map((option) => (
              <button
                type="button"
                key={option}
                onClick={() => {
                  onChange(option);
                  dialog.current?.close();
                }}
              >
                {option}
                {value === option && <Check size={18} />}
              </button>
            ))}
          {!options.some((option) =>
            option.toLowerCase().includes(search.toLowerCase()),
          ) && <p>No matching {label.toLowerCase()} found.</p>}
        </div>
      </dialog>
    </label>
  );
}
export default function BuyerOnboarding() {
  const { data: user, isLoading, isError, refetch } = useGetCurrentUserQuery();
  const [updateProfile, update] = useUpdateProfileMutation();
  const [requestEmail, sending] = useRequestEmailChangeMutation();
  const [confirmEmail, verifying] = useConfirmEmailChangeMutation();
  const [uploadAvatar, uploading] = useUploadAvatarMutation();
  const [loadInterests, interestsQuery] = useLazyGetMyInterestsQuery();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const step = paths.indexOf(pathname.replace(/\/$/, ""));
  const initialized = useRef("");
  const submitLock = useRef(false);
  const gallery = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const photoDialog = useRef<HTMLDialogElement>(null);
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState(["", "", ""]);
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const busy =
    update.isLoading ||
    sending.isLoading ||
    verifying.isLoading ||
    uploading.isLoading;
  useEffect(() => {
    if (!user || initialized.current === user.id) return;
    initialized.current = user.id;
    setFullName([user.firstName, user.lastName].filter(Boolean).join(" "));
    setState(user.state ?? "");
    setCity(user.city ?? "");
    setEmail(user.email ?? "");
    if (user.dateOfBirth) {
      const [y, m, d] = user.dateOfBirth.slice(0, 10).split("-");
      setDob([d, m, y]);
    }
  }, [user]);
  useEffect(() => {
    if (step === 3) void loadInterests();
  }, [step, loadInterests]);
  useEffect(() => {
    if (interestsQuery.data)
      setSelected(
        interestsQuery.data
          .filter((interest) => interest.isSelected)
          .map((interest) => interest.slug),
      );
  }, [interestsQuery.data]);
  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);
  useEffect(() => {
    setError("");
  }, [step]);
  if (isLoading)
    return (
      <main className="min-h-dvh bg-white text-[#1d1d1b]">
        <p role="status">Loading your profile…</p>
      </main>
    );
  if (isError || !user)
    return (
      <main className="min-h-dvh bg-white text-[#1d1d1b]">
        <div className="w-full max-w-140 rounded-[20px] bg-white px-5 py-7 shadow-[0_12px_40px_#00000009] sm:rounded-[26px] sm:p-12">
          <h1 className="text-[clamp(24px,6vw,30px)] font-semibold leading-tight tracking-[-.7px] sm:text-[32px] sm:tracking-[-1px]">
            We couldn't load your profile
          </h1>
          <button
            className="mt-8 block min-h-14 w-full rounded-full bg-black px-5 py-3.5 text-base text-white disabled:cursor-wait disabled:opacity-50 sm:mt-10"
            onClick={() => void refetch()}
          >
            Try again
          </button>
        </div>
      </main>
    );
  const savedStep = user.buyerOnboardingStep ?? 0;
  if (step < 0 || step > savedStep)
    return <Navigate to={paths[savedStep] ?? paths[0]} replace />;
  const saveStep = async (next: number, values = {}) => {
    await updateProfile({ ...values, buyerOnboardingStep: next }).unwrap();
    await refetch().unwrap();
    navigate(paths[next]);
  };

  async function resendEmailOtp() {
    if (submitLock.current || busy) return;

    submitLock.current = true;
    setError("");

    try {
      await requestEmail({
        userId: user.id,
        email: email.trim().toLowerCase(),
      }).unwrap();

      setCode("");
      setOtpSent(true);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      submitLock.current = false;
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (submitLock.current || busy) return;
    submitLock.current = true;
    setError("");
    try {
      if (step === 0) {
        if (!fullName.trim() || !state || !city)
          throw new Error("Add your full name, state, and city.");
        const [day, month, year] = dob;
        let dateOfBirth: string | undefined;
        if (dob.some(Boolean)) {
          dateOfBirth = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
          const date = new Date(`${dateOfBirth}T00:00:00Z`);
          if (
            !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth) ||
            !Number.isFinite(date.getTime()) ||
            date.toISOString().slice(0, 10) !== dateOfBirth ||
            date > new Date()
          )
            throw new Error(
              "Enter a valid date of birth, or leave all three fields empty.",
            );
        }
        const [firstName, ...rest] = fullName.trim().split(/\s+/);
        await saveStep(1, {
          firstName,
          lastName: rest.join(" "),
          state,
          city,
          dateOfBirth,
        });
      } else if (step === 1) {
        if (
          user.emailVerified &&
          email.trim().toLowerCase() === user.email?.toLowerCase()
        )
          await saveStep(2);
        else if (!otpSent) {
          await requestEmail({
            userId: user.id,
            email: email.trim().toLowerCase(),
          }).unwrap();
          setOtpSent(true);
        } else {
          await confirmEmail({
            userId: user.id,
            email: email.trim().toLowerCase(),
            code,
          }).unwrap();
          await saveStep(2);
        }
      } else if (step === 2) {
        if (!photo) {
          photoDialog.current?.showModal();
          return;
        }
        await uploadAvatar({ userId: user.id, avatar: photo }).unwrap();
        await saveStep(3);
      } else if (step === 3) {
        if (!selected.length)
          throw new Error("Choose at least one shopping interest.");
        await saveStep(4, { interests: selected });
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : errorMessage(cause));
    } finally {
      submitLock.current = false;
    }
  }
  function choosePhoto(file?: File) {
    photoDialog.current?.close();
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setError("Choose a JPG, PNG, or WebP image up to 5 MB.");
      return;
    }
    setPhoto(file);
    setError("");
  }
  return (
    <div className="min-h-dvh bg-white text-[#1d1d1b]">
      <header className="flex h-18 items-center justify-between gap-6 bg-[#085e55] px-6 py-5 sm:h-22 sm:px-[6.7vw]">
        <BrandLogo />
        <ProgressDots currentStep={Math.min(step + 1, 4)} />
      </header>
      {step === 4 ? (
        <main className="mx-auto max-w-310 px-6 py-[clamp(32px,8vw,130px)] [&>p]:mb-8 [&>p]:mt-5 [&>p]:text-base [&>p]:leading-relaxed [&>p]:text-[#777] min-[1001px]:[&>p]:mb-25 sm:[&>p]:text-lg">
          <h1 className="text-[clamp(24px,6vw,30px)] font-semibold leading-tight tracking-[-.7px] sm:text-[32px] sm:tracking-[-1px]">
            You're in,{" "}
            {[user.firstName, user.lastName].filter(Boolean).join(" ")} 🎉
          </h1>
          <p>
            Shop from thousands of verified vendors – safely, simply, and right
            from your chats.
          </p>
          <div className="grid grid-cols-1 gap-5 min-[1001px]:grid-cols-3">
            {[
              {
                image:
                  "https://res.cloudinary.com/sqnopokt/image/upload/v1793628440/Frame_2147227710_etpxod.png",
                title: "Explore the marketplace",
                text: "Browse verified vendors near you and across Nigeria.",
                action: "Start exploring",
                path: "/marketplace",
                color: "market",
              },
              {
                image:
                  "https://res.cloudinary.com/sqnopokt/image/upload/v1793628439/Frame_2147227713_fidsap.png",
                title: "Check today's offers",
                text: "Time-limited deals from vendors – updated every few hours.",
                action: "See Offers",
                path: "/offers",
                color: "offers",
              },
              {
                image:
                  "https://res.cloudinary.com/sqnopokt/image/upload/v1793628440/Frame_2147227714_2_crwruc.png",
                title: "See vendors you may know",
                text: "Discover skilled local makers – tailors, artists, craftsmen and more.",
                action: "Find Vendors",
                path: "/vendors",
                color: "vendors",
              },
            ].map((card) => (
              <article
                className={`relative min-h-47 overflow-hidden rounded-[20px] bg-cover bg-center p-5 sm:min-h-50 min-[1001px]:min-h-43 min-[1001px]:p-4 [&_h2]:max-w-[70%] [&_h2]:text-[26px] [&_h2]:font-medium [&_h2]:leading-[1.05] [&_h2]:tracking-[-.7px] min-[1001px]:[&_h2]:text-2xl [&_p]:mb-6 [&_p]:mt-2 [&_p]:max-w-[68%] [&_p]:text-sm [&_p]:leading-relaxed [&_button]:min-h-11 [&_button]:rounded-full [&_button]:bg-[#1e1e1e] [&_button]:px-5 [&_button]:py-2 [&_button]:text-[13px] [&_button]:text-white ${card.color === "market" ? "bg-[#22b162] text-[#f7d14d] [&_p]:text-[#e0f2e6]" : card.color === "offers" ? "bg-[#f3cd49]" : "bg-[#3187ff] text-white"}`}
                key={card.path}
                style={{ backgroundImage: `url(${card.image})` }}
              >
                <h2>{card.title}</h2>
                <p>{card.text}</p>
                <button onClick={() => navigate(card.path)}>
                  {card.action}
                </button>
              </article>
            ))}
          </div>
          <button
            className="mt-8 block min-h-14 w-full rounded-full bg-black px-5 py-3.5 text-base text-white disabled:cursor-wait disabled:opacity-50 sm:mt-10 sm:max-w-[320px]"
            onClick={() => navigate("/vendors", { replace: true })}
          >
            Go Home
          </button>
        </main>
      ) : (
        <main className="flex min-h-[calc(100dvh-72px)] items-start justify-center px-4 py-6 sm:min-h-[calc(100dvh-88px)] sm:items-center sm:py-[clamp(24px,6vw,100px)]">
          <form
            className="w-full max-w-140 rounded-[20px] bg-white px-5 py-7 shadow-[0_12px_40px_#00000009] sm:rounded-[26px] sm:p-12"
            onSubmit={(event) => void submit(event)}
          >
            <h1 className="text-[clamp(24px,6vw,30px)] font-semibold leading-tight tracking-[-.7px] sm:text-[32px] sm:tracking-[-1px]">
              {
                [
                  "Tell us a little about yourself.",
                  otpSent ? "Verify your email address" : "Enter email address",
                  "Upload your photo",
                  "What do you love to shop for?",
                ][step]
              }
            </h1>
            <p className="mb-6 mt-4 text-[15px] leading-relaxed text-[#777] sm:mb-8 sm:text-base">
              {
                [
                  "This helps us personalise your shopping experience.",
                  otpSent
                    ? `Enter the 6-digit verification code sent to ${email}.`
                    : "A 6-digit verification code will be sent to your email address.",
                  "Upload a clear photo of yourself.",
                  "Select your interests and we'll show you stores and products you'll actually care about.",
                ][step]
              }
            </p>
            {step === 0 && (
              <>
                <div className="mb-8 rounded-[10px] bg-[#22b162] bg-[radial-gradient(circle_at_80%_100%,#1c8e4f99_0_29px,transparent_30px)] px-5 py-4 text-sm leading-relaxed text-white sm:px-8">
                  Your name will only be visible to vendors when you place an
                  order.
                </div>
                <label className="mt-5 block text-sm sm:mt-5.5 [&_input]:mt-2.5 [&_input]:min-h-14 [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-[10px] [&_input]:border-0 [&_input]:bg-[#fafafa] [&_input]:px-3 [&_input]:py-3.5 [&_input]:text-base [&_input]:outline-offset-3">
                  Full Name
                  <input
                    autoComplete="name"
                    required
                    maxLength={160}
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Enter your full name"
                  />
                </label>
                <fieldset className="mt-5 block text-sm sm:mt-5.5 [&>div]:grid [&>div]:grid-cols-3 [&>div]:gap-2 [&_span]:text-[#999] [&_input]:mt-2.5 [&_input]:min-h-14 [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-[10px] [&_input]:border-0 [&_input]:bg-[#fafafa] [&_input]:px-3 [&_input]:py-3.5 [&_input]:text-base [&_input]:outline-offset-3">
                  <legend>
                    Date of birth <span>(Optional)</span>
                  </legend>
                  <div>
                    {["DD", "MM", "YYYY"].map((placeholder, index) => (
                      <input
                        aria-label={
                          ["Day of birth", "Month of birth", "Year of birth"][
                          index
                          ]
                        }
                        key={placeholder}
                        placeholder={placeholder}
                        inputMode="numeric"
                        maxLength={index === 2 ? 4 : 2}
                        value={dob[index]}
                        onChange={(event) =>
                          setDob(
                            dob.map((value, at) =>
                              at === index
                                ? event.target.value.replace(/\D/g, "")
                                : value,
                            ),
                          )
                        }
                      />
                    ))}
                  </div>
                </fieldset>
                <LocationPicker
                  label="State"
                  value={state}
                  options={locations.map((location) => location.name)}
                  onChange={(value) => {
                    setState(value);
                    setCity("");
                  }}
                />
                <LocationPicker
                  label="City"
                  value={city}
                  options={
                    locations.find((location) => location.name === state)
                      ?.cities ?? []
                  }
                  disabled={!state}
                  onChange={setCity}
                />
              </>
            )}
            {step === 1 && (
              <>
                {!otpSent ? (
                  <label className="mt-5 block text-sm sm:mt-5.5 [&_input]:mt-2.5 [&_input]:min-h-14 [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-[10px] [&_input]:border-0 [&_input]:bg-[#fafafa] [&_input]:px-3 [&_input]:py-3.5 [&_input]:text-base [&_input]:outline-offset-3">
                    Email Address
                    <input
                      autoComplete="email"
                      type="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="e.g. abc@gmail.com"
                    />
                  </label>
                ) : (
                  <>
                    <label className="mt-5 block text-sm sm:mt-5.5 [&_input]:mt-2.5 [&_input]:min-h-14 [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-[10px] [&_input]:border-0 [&_input]:bg-[#fafafa] [&_input]:px-3 [&_input]:py-3.5 [&_input]:text-base [&_input]:outline-offset-3">
                      Verification code
                      <input
                        autoComplete="one-time-code"
                        inputMode="numeric"
                        pattern="[0-9]{6}"
                        maxLength={6}
                        required
                        value={code}
                        onChange={(event) =>
                          setCode(event.target.value.replace(/\D/g, ""))
                        }
                        placeholder="6-digit code"
                      />
                    </label>
                    <button
                      className="mx-auto mt-3 block min-h-11 text-sm text-[#555]"
                      type="button"
                      disabled={busy}
                      onClick={() => void resendEmailOtp()}
                    >
                      {sending.isLoading ? "Resending code..." : "Resend verification code"}
                    </button>
                  </>
                )}
              </>
            )}
            {step === 2 && (
              <>
                <button
                  type="button"
                  className="mx-auto mt-9 block size-50 overflow-hidden rounded-full [&_img]:size-full [&_img]:object-cover"
                  aria-label="Choose profile photo"
                  onClick={() => photoDialog.current?.showModal()}
                >
                  <img
                    src={preview || user.avatarUrl || avatar}
                    alt="Profile photo preview"
                  />
                </button>
                <input
                  ref={gallery}
                  hidden
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => choosePhoto(event.target.files?.[0])}
                />
                <input
                  ref={camera}
                  hidden
                  type="file"
                  accept="image/*"
                  capture="user"
                  onChange={(event) => choosePhoto(event.target.files?.[0])}
                />
                <dialog
                  ref={photoDialog}
                  className="fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[min(516px,calc(100vw-32px))] rounded-[20px] border border-[#eee] bg-white px-6 py-9 shadow-[0_10px_50px_#0002] sm:p-12 backdrop:bg-black/40 [&>button:not(:first-child)]:my-3 [&>button:not(:first-child)]:min-h-14 [&>button:not(:first-child)]:w-full [&>button:not(:first-child)]:rounded-xl [&>button:not(:first-child)]:bg-[#f8f9fa] [&>button:not(:first-child)]:text-base"
                >
                  <button
                    type="button"
                    className="absolute right-1 top-1 grid min-h-11 min-w-11 place-items-center"
                    aria-label="Close photo options"
                    onClick={() => photoDialog.current?.close()}
                  >
                    <X />
                  </button>
                  <button
                    type="button"
                    onClick={() => gallery.current?.click()}
                  >
                    Upload from photos
                  </button>
                  <button type="button" onClick={() => camera.current?.click()}>
                    Camera
                  </button>
                </dialog>
              </>
            )}
            {step === 3 && (
              <>
                {interestsQuery.isFetching ? (
                  <p role="status">Loading interests…</p>
                ) : interestsQuery.isError ||
                  interestsQuery.data?.length === 0 ? (
                  <div
                    role="alert"
                    className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
                  >
                    Shopping interests are temporarily unavailable. Please try
                    again.
                    <button
                      type="button"
                      className="mt-3 block min-h-11 rounded-full bg-[#085e55] px-5 py-2 font-medium text-white"
                      onClick={() => void loadInterests()}
                    >
                      Retry interests
                    </button>
                  </div>
                ) : (
                  <div className="mt-8 flex flex-wrap gap-2.5 sm:gap-3 [&>button]:inline-flex [&>button]:min-h-12.5 [&>button]:items-center [&>button]:gap-3.5 [&>button]:rounded-full [&>button]:bg-[#f6f6f6] [&>button]:px-3.5 [&>button]:py-3 [&>button]:text-left [&>button]:text-sm sm:[&>button]:px-4 sm:[&>button]:py-3.5 [&_span]:grid [&_span]:size-6 [&_span]:shrink-0 [&_span]:place-items-center [&_span]:rounded-full [&_span]:bg-[#22b162] [&_span]:text-white">
                    {interestsQuery.data?.map((interest) => (
                      <button
                        type="button"
                        key={interest.slug}
                        aria-pressed={selected.includes(interest.slug)}
                        onClick={() =>
                          setSelected(
                            selected.includes(interest.slug)
                              ? selected.filter(
                                (slug) => slug !== interest.slug,
                              )
                              : [...selected, interest.slug],
                          )
                        }
                      >
                        {interest.name}
                        {selected.includes(interest.slug) && (
                          <span>
                            <Check size={20} />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
            {error && (
              <p
                role="alert"
                className="mt-5 text-sm leading-relaxed text-red-700"
              >
                {error}
              </p>
            )}
            <button
              className="mt-8 block min-h-14 w-full rounded-full bg-black px-5 py-3.5 text-base text-white disabled:cursor-wait disabled:opacity-50 sm:mt-10"
              disabled={
                busy ||
                (step === 3 && (!selected.length || interestsQuery.isFetching))
              }
            >
              {busy
                ? "Saving…"
                : step === 2 && !photo
                  ? "Upload"
                  : otpSent && step === 1
                    ? "Verify"
                    : "Continue"}
            </button>
            {step === 2 && (
              <button
                type="button"
                className="mx-auto mt-3 block min-h-11 text-sm text-[#555]"
                disabled={busy}
                onClick={() => {
                  if (submitLock.current) return;
                  submitLock.current = true;
                  void saveStep(3)
                    .catch((cause) => setError(errorMessage(cause)))
                    .finally(() => {
                      submitLock.current = false;
                    });
                }}
              >
                Skip photo for now
              </button>
            )}
          </form>
        </main>
      )}
    </div>
  );
}