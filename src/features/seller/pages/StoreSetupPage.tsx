import { BrandLogo } from "../../../components/branding/BrandLogo";
import { StoreSetupFields } from "../components/setup/StoreSetupFields";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useGetCurrentUserQuery } from "../../../api/auth.api";
import { useAppSelector } from "../../../app/hooks";
import type { AuthUser } from "../../../types/auth/auth";
import { isSeller, sellerRequest, type StoreProfile } from "../api/sellerApi";
import { IdentityUpload } from "../components/setup/IdentityUpload";
import "../styles/seller.css";

type Step =
  | "intro"
  | "business"
  | "location"
  | "identity"
  | "bank"
  | "terms"
  | "submitted";
const initial = {
  storeName: "",
  category: "",
  subCategory: "",
  state: "",
  city: "",
  lga: "",
  address: "",
  landmark: "",
  description: "",
};
export default function StoreSetupPage() {
  const token = useAppSelector((state) => state.auth.accessToken);
  const {
    data,
    isLoading,
    error: accountError,
  } = useGetCurrentUserQuery(undefined, { skip: !token });
  const user: AuthUser | undefined = data?.user ?? data;
  const navigate = useNavigate();
  const [representativeName, setRepresentativeName] = useState("");
  const [representativeRole, setRepresentativeRole] = useState(
    "Authorized representative",
  );
  const [step, setStep] = useState<Step>("intro");
  const [details, setDetails] = useState(initial);
  const [profile, setProfile] = useState<StoreProfile | null>(null);
  const [files, setFiles] = useState<
    Partial<Record<"logo" | "banner" | "cac", File>>
  >({});
  const [bank, setBank] = useState({
    bankName: "",
    bankCode: "",
    accountNumber: "",
    accountName: "",
  });
  const [confirmBank, setConfirmBank] = useState(false);
  const [sellerType, setSellerType] = useState("RETAILER");
  const [accepted, setAccepted] = useState<boolean | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [restoreFailed, setRestoreFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!user?.id || !token) return;
    const controller = new AbortController();
    void (async () => {
      try {
        const saved = await sellerRequest<StoreProfile>(
          `/vendors/${user.id}/profile`,
          token,
          "GET",
          undefined,
          controller.signal,
        );
        setProfile(saved);
        setDetails(
          Object.fromEntries(
            Object.keys(initial).map((key) => [
              key,
              saved[key as keyof StoreProfile] ?? "",
            ]),
          ) as typeof initial,
        );
        setBank({
          bankName: saved.bankName ?? "",
          bankCode: saved.bankCode ?? "",
          accountNumber: saved.bankAccountNumber ?? "",
          accountName: saved.bankAccountName ?? "",
        });
        setStep(
          saved.setupCompleted
            ? "submitted"
            : saved.bankAccountNumber
              ? "terms"
              : saved.logoUrl &&
                  (user.registrationType !== "BUSINESS" || saved.cacUrl)
                ? "bank"
                : "identity",
        );
      } catch (cause) {
        if (controller.signal.aborted) return;
        const message =
          cause instanceof Error
            ? cause.message
            : "Unable to restore your store.";
        if (message !== "Vendor profile not found.") {
          setError(message);
          setRestoreFailed(true);
        }
      } finally {
        if (!controller.signal.aborted) setRestoring(false);
      }
    })();
    return () => controller.abort();
  }, [user?.id, user?.registrationType, token, retry]);
  const update = (name: keyof typeof initial, value: string) =>
    setDetails((old) => ({
      ...old,
      [name]: value,
      ...(name === "state" ? { city: "", lga: "" } : {}),
      ...(name === "category" ? { subCategory: "" } : {}),
    }));
  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save your store.",
      );
    } finally {
      setBusy(false);
    }
  };
  const path = `/vendors/${user?.id}`;
  const field = (
    name: keyof typeof initial,
    label: string,
    placeholder: string,
    maxLength: number,
    required = true,
  ) => (
    <label className="seller-field">
      {label}
      <input
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        value={details[name]}
        onChange={(event) => update(name, event.target.value)}
      />
    </label>
  );
  const select = (
    name: keyof typeof initial,
    label: string,
    options: string[],
    placeholder = "Select",
  ) => (
    <label className="seller-field">
      {label}
      <select
        required
        value={details[name]}
        onChange={(event) => update(name, event.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  );
  if (!token) return <Navigate to="/auth/login" replace />;
  if (isLoading || (user && restoring))
    return (
      <main className="seller-loading" role="status">
        Restoring your store setup…
      </main>
    );
  if (accountError)
    return (
      <main className="seller-loading">
        Unable to load your account. <Link to="/auth/login">Sign in again</Link>
      </main>
    );
  if (!isSeller(user)) return <Navigate to="/vendors" replace />;
  if (restoreFailed)
    return (
      <main className="seller-loading">
        <p role="alert">{error}</p>
        <button
          onClick={() => {
            setRestoreFailed(false);
            setRestoring(true);
            setRetry((v) => v + 1);
          }}
        >
          Retry restoring setup
        </button>
      </main>
    );
  const stage =
    step === "intro" ||
    step === "business" ||
    step === "location" ||
    step === "identity"
      ? 1
      : step === "bank"
        ? 2
        : 3;
  const upload = (name: "logo" | "cac" | "banner", label: string) => (
    <IdentityUpload
      name={name}
      label={label}
      file={files[name]}
      saved={profile?.[`${name}Url`]}
      onChange={(file) => {
        if (
          !["image/png", "image/jpeg"].includes(file.type) ||
          file.size > 2 * 1024 * 1024
        ) {
          setError("Choose a PNG or JPEG no larger than 2MB.");
          return;
        }
        setError("");
        setFiles((old) => ({ ...old, [name]: file }));
      }}
    />
  );
  const back: Partial<Record<Step, Step>> = {
    business: "intro",
    location: "business",
    identity: "location",
    bank: "identity",
    terms: "bank",
  };
  return (
    <div className="seller-app setup-app">
      <header className="setup-header">
        <Link to="/seller/shop">
          <BrandLogo />
        </Link>
        <div className="setup-dots" aria-label={`Setup stage ${stage} of 4`}>
          {[0, 1, 2, 3].map((index) => (
            <span key={index} className={index === stage ? "active" : ""} />
          ))}
        </div>
      </header>
      {error && step === "intro" ? (
        <p className="seller-error" role="alert">
          {error}
          <button
            onClick={() => {
              setError("");
              setRestoring(true);
              setRetry(retry + 1);
            }}
          >
            Retry
          </button>
        </p>
      ) : null}
      <main
        className={`setup-main ${step === "terms" ? "setup-terms-main" : ""}`}
      >
        {step === "intro" && (
          <section className="setup-card setup-intro">
            <img src="/amico.png" alt="Illustration of a store" />
            <div>
              <h1>Set up your store.</h1>
              <p>
                Your store is your professional presence on Whazzonline. Let’s
                start with the basics.
              </p>
              <button
                className="seller-button dark"
                onClick={() => setStep("business")}
              >
                Start setup
              </button>
            </div>
          </section>
        )}
        {step === "submitted" && (
          <section className="setup-submitted">
            <div className="submitted-check">
              <Check size={42} />
            </div>
            <h1>Account successfully submitted</h1>
            <p>
              We are reviewing your store, we will get
              <br />
              back to you in 2 days.
            </p>
            <button
              className="seller-button green"
              onClick={() => navigate("/vendors", { replace: true })}
            >
              Go to your shop
            </button>
          </section>
        )}
        {!["intro", "submitted"].includes(step) && (
          <form
            className={step === "terms" ? "setup-terms" : "setup-card"}
            onSubmit={(event) => {
              event.preventDefault();
              void run(async () => {
                if (step === "business") {
                  setStep("location");
                  return;
                }
                if (step === "location") {
                  const saved = await sellerRequest<StoreProfile>(
                    `${path}/profile`,
                    token,
                    "PUT",
                    details,
                  );
                  setProfile(saved);
                  setStep("identity");
                  return;
                }
                if (step === "identity") {
                  if (!files.logo && !profile?.logoUrl)
                    throw new Error("Upload your store logo to continue.");
                  if (
                    user?.registrationType === "BUSINESS" &&
                    !files.cac &&
                    !profile?.cacUrl
                  )
                    throw new Error("Upload your CAC certificate to continue.");
                  const form = new FormData();
                  Object.entries(files).forEach(([name, file]) => {
                    if (file) form.append(name, file);
                  });
                  if ([...form.keys()].length)
                    setProfile(
                      await sellerRequest<StoreProfile>(
                        `${path}/identity`,
                        token,
                        "POST",
                        form,
                      ),
                    );
                  setFiles({});
                  setStep("bank");
                  return;
                }
                if (step === "bank") {
                  if (!bank.bankCode || !/^\d{10}$/.test(bank.accountNumber))
                    throw new Error(
                      "Choose your bank and enter a 10-digit account number.",
                    );
                  if (!confirmBank) {
                    setConfirmBank(true);
                    return;
                  }
                  setProfile(
                    await sellerRequest<StoreProfile>(
                      `${path}/bank`,
                      token,
                      "PUT",
                      bank,
                    ),
                  );
                  setStep("terms");
                  return;
                }
                if (step === "terms") {
                  if (!accepted)
                    throw new Error("Accept the terms to submit your store.");
                  const saved = await sellerRequest<StoreProfile>(
                    `${path}/submit`,
                    token,
                    "POST",
                    {
                      sellerType,
                      termsAccepted: true,
                      representativeName: representativeName.trim(),
                      representativeRole,
                    },
                  );
                  if (!saved.setupCompleted)
                    throw new Error(
                      "Store submission did not complete. Please retry.",
                    );
                  setProfile(saved);
                  setStep("submitted");
                }
              });
            }}
          >
            <StoreSetupFields
              step={step}
              details={details}
              profile={profile}
              user={user}
              field={field}
              select={select}
              update={update}
              upload={upload}
              bank={bank}
              setBank={setBank}
              confirmBank={confirmBank}
              setConfirmBank={setConfirmBank}
              sellerType={sellerType}
              setSellerType={setSellerType}
              accepted={accepted}
              setAccepted={setAccepted}
            />
            {step === "terms" && (
              <div className="my-5 grid gap-4">
                <label>
                  CEO or authorized representative
                  <input
                    className="mt-2 block w-full rounded-lg border p-3"
                    required
                    minLength={2}
                    maxLength={120}
                    value={representativeName}
                    onChange={(event) =>
                      setRepresentativeName(event.target.value)
                    }
                  />
                </label>
                <label>
                  Role
                  <select
                    className="ml-3 rounded border p-2"
                    value={representativeRole}
                    onChange={(event) =>
                      setRepresentativeRole(event.target.value)
                    }
                  >
                    <option>CEO</option>
                    <option>Authorized representative</option>
                  </select>
                </label>
                <p className="text-sm text-gray-500">
                  Every merchant must name a CEO or authorized representative.
                  These details appear in About.
                </p>
              </div>
            )}
            {error && (
              <p className="seller-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="seller-button dark"
              disabled={busy || (step === "terms" && !accepted)}
            >
              {busy
                ? "Saving…"
                : step === "bank"
                  ? confirmBank
                    ? "Confirm bank"
                    : "Add bank"
                  : step === "terms"
                    ? "Submit"
                    : "Continue"}
            </button>
            <button
              className="setup-back"
              type="button"
              disabled={busy}
              onClick={() => {
                setError("");
                setStep(back[step] ?? "intro");
              }}
            >
              Back
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
