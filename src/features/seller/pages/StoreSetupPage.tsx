import { StoreSetupFields } from "../components/setup/StoreSetupFields";
import { StoreSetupTerms } from "../components/setup/StoreSetupTerms";
import { RepresentativePhotoField } from "../../merchants/RepresentativePhotoField";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useGetCurrentUserQuery } from "../../../api/auth.api";
import { useAppSelector } from "../../../app/hooks";
import type { AuthUser } from "../../../types/auth/auth";
import { isSeller, sellerRequest, type StoreProfile } from "../api/sellerApi";
import { IdentityUpload } from "../components/setup/IdentityUpload";
import { BrandMark } from "../../../components/branding/BrandMark";
import type { Bank } from "../components/setup/BankPicker";

type Step =
  | "intro"
  | "business"
  | "location"
  | "identity"
  | "bank"
  | "terms"
  | "representative"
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
const isValidStoreName = (name: string) => {
  const length = name.trim().length;
  return length >= 3 && length <= 32;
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
  const [representativePhoto, setRepresentativePhoto] = useState<File>();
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
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [restoreFailed, setRestoreFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [banksLoading, setBanksLoading] = useState(false);
  const [banksError, setBanksError] = useState("");
  const [bankRetry, setBankRetry] = useState(0);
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
        setSellerType(saved.sellerType || "RETAILER");
        setRepresentativeName(saved.representativeName || "");
        setRepresentativeRole(
          saved.representativeRole || "Authorized representative",
        );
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
  useEffect(() => {
    if (!token || step !== "bank") return;
    const controller = new AbortController();
    setBanksLoading(true);
    setBanksError("");
    void sellerRequest<Bank[]>(
      "/vendors/banks",
      token,
      "GET",
      undefined,
      controller.signal,
    )
      .then(setBanks)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setBanksError(
            cause instanceof Error
              ? cause.message
              : "Unable to load available banks.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setBanksLoading(false);
      });
    return () => controller.abort();
  }, [bankRetry, step, token]);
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
      const status =
        typeof cause === "object" && cause !== null && "status" in cause
          ? cause.status
          : undefined;
      setError(
        step === "identity" && status === 413
          ? "Each file must be 5 MB or smaller. Choose a smaller file and try again."
          : cause instanceof Error
            ? cause.message
            : "Unable to save your store.",
      );
    } finally {
      setBusy(false);
    }
  };
  const path = `/vendors/${user?.id}`;
  const openSavedCac = async () => {
    if (!token) return;
    const documentWindow = window.open("about:blank", "_blank");
    if (!documentWindow) {
      setError("Allow pop-ups to open your CAC certificate.");
      return;
    }
    documentWindow.opener = null;
    setError("");
    try {
      const { url } = await sellerRequest<{ url: string }>(
        `${path}/cac-download`,
        token,
      );
      documentWindow.location.replace(url);
    } catch (cause) {
      documentWindow.close();
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to open your CAC certificate. Please try again.",
      );
    }
  };
  const field = (
    name: keyof typeof initial,
    label: string,
    placeholder: string,
    maxLength: number,
    required = true,
  ) => (
    <label className="seller-field block mt-5.5 text-[13px] leading-normal [&_input]:w-full [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:p-[13px_12px] [&_input]:mt-2 [&_input]:min-h-12 [&_input]:text-[#262626] [&_input]:text-[13px] [&_select]:w-full [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:p-[13px_12px] [&_select]:mt-2 [&_select]:min-h-12 [&_select]:text-[#262626] [&_select]:text-[13px] [&_textarea]:w-full [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:p-[13px_12px] [&_textarea]:mt-2 [&_textarea]:min-h-27.5 [&_textarea]:text-[#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:text-[#a8a8a8] [&_textarea::placeholder]:text-[#a8a8a8] [&_small]:block [&_small]:text-[#828282] [&_small]:mt-2 [&_small]:text-[11px]">
      {label}
      <input
        required={required}
        minLength={name === "storeName" ? 3 : undefined}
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
    <label className="seller-field block mt-5.5 text-[13px] leading-normal [&_input]:w-full [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:p-[13px_12px] [&_input]:mt-2 [&_input]:min-h-12 [&_input]:text-[#262626] [&_input]:text-[13px] [&_select]:w-full [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:p-[13px_12px] [&_select]:mt-2 [&_select]:min-h-12 [&_select]:text-[#262626] [&_select]:text-[13px] [&_textarea]:w-full [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:p-[13px_12px] [&_textarea]:mt-2 [&_textarea]:min-h-27.5 [&_textarea]:text-[#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:text-[#a8a8a8] [&_textarea::placeholder]:text-[#a8a8a8] [&_small]:block [&_small]:text-[#828282] [&_small]:mt-2 [&_small]:text-[11px]">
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
      <main
        className="seller-loading min-h-[65vh] flex items-center justify-center gap-5 flex-col"
        role="status"
      >
        Restoring your store setup…
      </main>
    );
  if (accountError)
    return (
      <main className="seller-loading min-h-[65vh] flex items-center justify-center gap-5 flex-col">
        Unable to load your account. <Link to="/auth/login">Sign in again</Link>
      </main>
    );
  if (!isSeller(user)) return <Navigate to="/vendors" replace />;
  if (restoreFailed)
    return (
      <main className="seller-loading min-h-[65vh] flex items-center justify-center gap-5 flex-col">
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
  if (step === "terms") {
    return (
      <StoreSetupTerms
        accepted={accepted}
        onAcceptanceChange={setAccepted}
        onBack={() => {
          setError("");
          setStep("bank");
        }}
        onContinue={() => {
          setError("");
          setStep("representative");
        }}
      />
    );
  }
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
      onOpenSavedPdf={name === "cac" ? () => void openSavedCac() : undefined}
      onChange={(file) => {
        const isPdf =
          name === "cac" &&
          (file.type === "application/pdf" ||
            ((!file.type || file.type === "application/octet-stream") &&
              /\.pdf$/i.test(file.name)));
        if (
          (!isPdf && !["image/png", "image/jpeg"].includes(file.type)) ||
          file.size > (name === "cac" ? 5 : 2) * 1024 * 1024
        ) {
          setError(
            name === "cac"
              ? "Choose a PDF, PNG or JPEG no larger than 5MB."
              : "Choose a PNG or JPEG no larger than 2MB.",
          );
          return;
        }
        if (file.size === 0) {
          setError(
            name === "cac"
              ? "This certificate is empty. Choose another file."
              : "This image is empty. Choose another image.",
          );
          return;
        }
        setError("");
        const selected =
          isPdf && file.type !== "application/pdf"
            ? new File([file], file.name, {
                type: "application/pdf",
                lastModified: file.lastModified,
              })
            : file;
        setFiles((old) => ({ ...old, [name]: selected }));
      }}
    />
  );
  const back: Partial<Record<Step, Step>> = {
    business: "intro",
    location: "business",
    identity: "location",
    bank: "identity",
    representative: "terms",
  };
  return (
    <div className="seller-app text-[#202020] [background:#fff] min-h-screen font-[Poppins,sans-serif] [&_button]:[font:inherit] [&_input]:[font:inherit] [&_select]:[font:inherit] [&_textarea]:[font:inherit] [&_button:not(:disabled)]:cursor-pointer [&_summary]:cursor-pointer [&_label:has(input[type='file'])]:cursor-pointer [&_button:disabled]:opacity-[0.5] [&_button:disabled]:cursor-wait [&_button:focus-visible]:[outline:2px_solid_#23b363] [&_button:focus-visible]:outline-offset-[3px] [&_a:focus-visible]:[outline:2px_solid_#23b363] [&_a:focus-visible]:outline-offset-[3px] [&_input:focus-visible]:[outline:2px_solid_#23b363] [&_input:focus-visible]:outline-offset-[3px] [&_select:focus-visible]:[outline:2px_solid_#23b363] [&_select:focus-visible]:outline-offset-[3px] [&_textarea:focus-visible]:[outline:2px_solid_#23b363] [&_textarea:focus-visible]:outline-offset-[3px] setup-app">
      <header className="setup-header [&_img]:w-27.5 [&_img]:h-auto p-[28px_3.8%] flex justify-between items-center min-[1700px]:[&_img]:w-27.5 max-[800px]:p-6">
        <Link to="/seller/shop">
          <BrandMark />
        </Link>
        <div
          className="setup-dots flex items-center gap-2.25 [&_span]:w-2 [&_span]:h-2 [&_span]:rounded-[50%] [&_span]:[background:#eaeaea] [&_span.active]:w-6.75 [&_span.active]:[background:#22b162]"
          aria-label={`Setup stage ${stage} of 4`}
        >
          {[0, 1, 2, 3].map((index) => (
            <span key={index} className={index === stage ? "active" : ""} />
          ))}
        </div>
      </header>
      {error && step === "intro" ? (
        <p
          className="seller-error text-[#b42318] text-[14px] m-[20px_auto] text-center max-w-160 [&_button]:ml-3.75 [&_button]:underline"
          role="alert"
        >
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
      <main className="setup-main min-h-[calc(100dvh-100px)] flex items-center justify-center p-[24px_20px_70px] min-[1700px]:pb-25 max-[800px]:pt-7.5 max-[800px]:items-start">
        {step === "intro" && (
          <section className="setup-card w-full p-12 rounded-3xl [box-shadow:0_16px_45px_#00000007] [background:white] [&_h1]:text-[30px] [&_h1]:font-medium [&_h1]:leading-[1.2] [&_h1]:tracking-[-1px] [&_>_p]:text-[#828282] [&_>_p]:text-[16px] [&_>_p]:leading-[1.6] [&_>_p]:m-[16px_0_32px] [&_>_.seller-button]:w-full [&_>_.seller-button]:mt-7.5 [&_>_.seller-button]:min-h-14 [&_>_.seller-button]:text-[16px] min-[1700px]:max-w-160 min-[1700px]:p-13.75 min-[1700px]:[&_h1]:text-[36px] min-[1700px]:[&_>_p]:text-[19px] min-[1700px]:[&_.seller-field]:text-[16px] min-[1700px]:[&_.seller-field]:mt-6 min-[1700px]:[&_.seller-field_input]:min-h-16 min-[1700px]:[&_.seller-field_input]:text-[16px] min-[1700px]:[&_.seller-field_select]:min-h-16 min-[1700px]:[&_.seller-field_select]:text-[16px] min-[1700px]:[&_>_.seller-button]:min-h-16 min-[1700px]:[&_>_.seller-button]:text-[19px] max-[800px]:p-[30px_24px] max-[800px]:[&_h1]:text-[26px] setup-intro grid grid-cols-[1.15fr_1fr] gap-11.25 max-w-210 items-center [&_>_img]:w-full [&_>_img]:max-h-82.5 [&_>_img]:object-contain [&_div]:text-center [&_h1]:whitespace-nowrap [&_p]:text-[16px] [&_p]:leading-[1.6] [&_p]:text-[#828282] [&_p]:m-[14px_0_30px] [&_.seller-button]:w-full [&_.seller-button]:min-h-14 [&_.seller-button]:text-[16px] min-[1700px]:[&_p]:text-[19px] min-[1700px]:[&_>_img]:max-h-[390px] min-[1700px]:[&_.seller-button]:min-h-[64px] max-[800px]:grid-cols-[1fr] max-[800px]:max-w-[500px] max-[800px]:gap-[20px] max-[800px]:[&_>_img]:max-h-[240px] max-[800px]:[&_h1]:[white-space:normal]">
            <img src="/amico.png" alt="Illustration of a store" />
            <div>
              <h1>Set up your store.</h1>
              <p>
                Your store is your professional presence on Whazzonline. Let’s
                start with the basics.
              </p>
              <button
                className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] dark"
                onClick={() => setStep("business")}
              >
                Start setup
              </button>
            </div>
          </section>
        )}
        {step === "submitted" && (
          <section className="setup-submitted [&_h1]:text-[30px] [&_h1]:font-medium [&_h1]:leading-[1.2] [&_h1]:tracking-[-1px] text-center [&_p]:text-[16px] [&_p]:[color:#828282] [&_p]:mt-[15px] [&_p]:leading-[1.5] [&_>_.seller-button]:mt-[30px] [&_>_.seller-button]:min-w-[280px] min-[1700px]:[&_h1]:text-[36px] max-[800px]:[&_h1]:text-[26px] max-[800px]:[margin:60px_0]">
            <div className="submitted-check [border:5px_solid_#36d780] [background:#22b162] rounded-[50%] w-[210px] h-[210px] grid place-items-center [color:white] [margin:0_auto_48px] max-[800px]:w-[170px] max-[800px]:h-[170px]">
              <Check size={42} />
            </div>
            <h1>Account successfully submitted</h1>
            <button
              className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
              onClick={() => navigate("/vendors", { replace: true })}
            >
              Go to your shop
            </button>
          </section>
        )}
        {!["intro", "submitted"].includes(step) && (
          <form
            className="setup-card w-[100%] max-w-[560px] p-[48px] rounded-[24px] [box-shadow:0_16px_45px_#00000007] [background:white] [&_h1]:text-[30px] [&_h1]:font-medium [&_h1]:leading-[1.2] [&_h1]:tracking-[-1px] [&_>_p]:[color:#828282] [&_>_p]:text-[16px] [&_>_p]:leading-[1.6] [&_>_p]:[margin:16px_0_32px] [&_>_.seller-button]:w-[100%] [&_>_.seller-button]:mt-[30px] [&_>_.seller-button]:min-h-[56px] [&_>_.seller-button]:text-[16px] min-[1700px]:max-w-[640px] min-[1700px]:p-[55px] min-[1700px]:[&_h1]:text-[36px] min-[1700px]:[&_>_p]:text-[19px] min-[1700px]:[&_.seller-field]:text-[16px] min-[1700px]:[&_.seller-field]:mt-[24px] min-[1700px]:[&_.seller-field_input]:min-h-[64px] min-[1700px]:[&_.seller-field_input]:text-[16px] min-[1700px]:[&_.seller-field_select]:min-h-[64px] min-[1700px]:[&_.seller-field_select]:text-[16px] min-[1700px]:[&_>_.seller-button]:min-h-[64px] min-[1700px]:[&_>_.seller-button]:text-[19px] max-[800px]:[padding:30px_24px] max-[800px]:[&_h1]:text-[26px]"
            onSubmit={(event) => {
              event.preventDefault();
              void run(async () => {
                if (step === "business") {
                  if (!isValidStoreName(details.storeName))
                    throw new Error(
                      "Enter a business name between 3 and 32 characters.",
                    );
                  setDetails((current) => ({
                    ...current,
                    storeName: current.storeName.trim(),
                  }));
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
                if (step === "representative") {
                  if (!accepted)
                    throw new Error("Accept the terms to submit your store.");
                  if (representativeName.trim().length < 2)
                    throw new Error(
                      "Enter the name of your CEO or authorized representative.",
                    );
                  if (representativePhoto) {
                    const upload = new FormData();
                    upload.append("photo", representativePhoto);
                    setProfile(
                      await sellerRequest<StoreProfile>(
                        `${path}/representative-photo`,
                        token,
                        "POST",
                        upload,
                      ),
                    );
                    setRepresentativePhoto(undefined);
                  }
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
              user={user}
              field={field}
              select={select}
              update={update}
              upload={upload}
              bank={bank}
              setBank={setBank}
              confirmBank={confirmBank}
              setConfirmBank={setConfirmBank}
              banks={banks}
              banksLoading={banksLoading}
              banksError={banksError}
              retryBanks={() => setBankRetry((value) => value + 1)}
              sellerType={sellerType}
              setSellerType={setSellerType}
            />
            {step === "representative" && (
              <div className="mt-5 grid gap-4">
                <section className="rounded-2xl border border-[#e1eee8] bg-[#f7fbf8] p-4 sm:p-5">
                  <div className="flex items-start gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#dff2e7] text-[#085e55]">
                      <span
                        aria-hidden="true"
                        className="text-base font-semibold"
                      >
                        2
                      </span>
                    </span>
                    <div>
                      <h2 className="text-[15px] font-semibold text-[#202020]">
                        Who represents your business?
                      </h2>
                      <p className="mt-1 text-[12px] leading-[1.5] text-[#6f7d76]">
                        This profile helps customers know who is behind the
                        store.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 rounded-xl border border-[#e5ebe7] bg-white p-3">
                    <RepresentativePhotoField
                      file={representativePhoto}
                      saved={profile?.representativePhotoUrl}
                      disabled={busy}
                      onChange={setRepresentativePhoto}
                    />
                  </div>
                  <label className="mt-4 block text-[13px] text-[#303a35]">
                    Full name
                    <input
                      className="mt-2 block min-h-12 w-full rounded-xl border border-[#e5ebe7] bg-white px-3 py-3 text-[13px] text-[#202020] outline-none transition focus:border-[#22b162] focus:ring-2 focus:ring-[#22b162]/15"
                      required
                      minLength={2}
                      maxLength={120}
                      placeholder="Enter their full name"
                      value={representativeName}
                      onChange={(event) =>
                        setRepresentativeName(event.target.value)
                      }
                    />
                  </label>
                  <label className="mt-4 block text-[13px] text-[#303a35]">
                    Role in the business
                    <select
                      className="mt-2 block min-h-12 w-full rounded-xl border border-[#e5ebe7] bg-white px-3 py-3 text-[13px] text-[#202020] outline-none transition focus:border-[#22b162] focus:ring-2 focus:ring-[#22b162]/15"
                      value={representativeRole}
                      onChange={(event) =>
                        setRepresentativeRole(event.target.value)
                      }
                    >
                      <option>CEO</option>
                      <option>Authorized representative</option>
                    </select>
                  </label>
                  <p className="mt-3 text-[11px] leading-[1.5] text-[#748078]">
                    These details will appear in your store’s About section.
                  </p>
                </section>
              </div>
            )}
            {error && (
              <p
                className="seller-error [color:#b42318] text-[14px] [margin:20px_auto] text-center max-w-[640px] [&_button]:ml-[15px] [&_button]:underline"
                role="alert"
              >
                {error}
              </p>
            )}
            <button
              className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] dark"
              disabled={busy || (step === "representative" && !accepted)}
            >
              {busy
                ? "Saving…"
                : step === "bank"
                  ? confirmBank
                    ? "Confirm bank"
                    : "Add bank"
                  : step === "representative"
                    ? "Finish store setup"
                    : "Continue"}
            </button>
            <button
              className="setup-back block [margin:15px_auto_-15px] [color:#7e7e7e] text-[12px]"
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
