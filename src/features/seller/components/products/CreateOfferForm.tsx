import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronLeft } from "lucide-react";
import { sellerRequest } from "../../api/sellerApi";
import type { SellerProduct, StoreProfile } from "../../types/seller";
import { OfferProductPicker } from "../../../offers/OfferProductPicker";
import {
  OfferDetailsFields,
  type OfferDraft,
} from "../../../offers/OfferDetailsFields";
import { OfferBanner, OfferProductPreview } from "../../../offers/OfferPreview";
import { OfferContentFields } from "../../../offers/OfferContentFields";
import { OfferScheduleFields } from "../../../offers/OfferScheduleFields";
import {
  discountPrice,
  localDateTime,
  offerLabels,
  type Offer,
  type OfferType,
} from "../../../offers/offerModels";
import {
  OfferIcon,
  OfferModal,
  primaryButton,
} from "../../../offers/OfferShared";
const kinds: OfferType[] = [
  "PRICE_DISCOUNT",
  "BUNDLE_DEAL",
  "DELIVERY",
  "FLASH_SALE",
];
export function CreateOfferForm({
  products,
  profile,
  userId,
  token,
  initialOffer,
  onSaved,
  onCancel,
  onRefresh,
}: {
  products: SellerProduct[];
  profile: StoreProfile;
  userId: string;
  token: string;
  initialOffer?: Offer;
  onSaved: () => void;
  onCancel: () => void;
  onRefresh: () => void;
}) {
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [requestId] = useState(() => crypto.randomUUID());
  const [draftId, setDraftId] = useState(initialOffer?.id);
  const [mediaUrls, setMediaUrls] = useState(initialOffer?.mediaUrls || []);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [scheduleConfirmed, setScheduleConfirmed] = useState(
    () => !!initialOffer && Date.parse(initialOffer.startsAt) > Date.now(),
  );
  const [d, setD] = useState<OfferDraft>(() => {
    const future = localDateTime(
      new Date(initialOffer?.startsAt || Date.now() + 86400000),
    );
    return {
      type: initialOffer?.type || "PRICE_DISCOUNT",
      selected: initialOffer?.products.map((p) => p.id) || [],
      discountType: initialOffer?.discountType || "PERCENTAGE",
      value: String(
        initialOffer?.discountValue ||
          initialOffer?.bundlePrice ||
          initialOffer?.deliveryFee ||
          "",
      ),
      bundleName:
        initialOffer?.type === "BUNDLE_DEAL" ? initialOffer.name || "" : "",
      deliveryType: initialOffer?.deliveryType || "FREE",
      minimum: String(initialOffer?.minimumOrderValue || ""),
      minimumEnabled: !!initialOffer?.minimumOrderValue,
      stock: String(initialOffer?.stockLimit || ""),
      stockEnabled: !!initialOffer?.stockLimit,
      location: initialOffer?.applicableLocations?.[0]?.startsWith("STATE:")
        ? "STATE"
        : initialOffer?.applicableLocations?.includes("NATIONAL")
          ? "NATIONAL"
          : "LOCAL",
      name: initialOffer?.name || "",
      description: initialOffer?.description || "",
      duration: initialOffer
        ? Math.round(
            (Date.parse(initialOffer.endsAt) -
              Date.parse(initialOffer.startsAt)) /
              3600000,
          )
        : 24,
      scheduled:
        !!initialOffer && Date.parse(initialOffer.startsAt) > Date.now(),
      date: future.slice(0, 10),
      time: future.slice(11, 16),
    };
  });
  const update = <K extends keyof OfferDraft>(key: K, value: OfferDraft[K]) => {
    setD((prev) => ({ ...prev, [key]: value }));
    setError("");
  };
  const previewUrls = useRef<string[]>([]);
  function changeFiles(next: File[]) {
    previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
    previewUrls.current = next.map((file) => URL.createObjectURL(file));
    setPreviews(previewUrls.current);
    setFiles(next);
  }
  useEffect(
    () => () => previewUrls.current.forEach((url) => URL.revokeObjectURL(url)),
    [],
  );
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [step]);
  const selected = products.filter((p) => d.selected.includes(p.id));
  const start = d.scheduled ? new Date(`${d.date}T${d.time}`) : new Date();
  const end = new Date(start.getTime() + d.duration * 3600000);
  const preview: Offer = {
    id: draftId || "preview",
    type: d.type,
    status: d.scheduled ? "SCHEDULED" : "ACTIVE",
    name: d.name || d.bundleName,
    description: d.description,
    mediaUrls: [...mediaUrls, ...previews],
    startsAt: Number.isNaN(start.getTime())
      ? new Date().toISOString()
      : start.toISOString(),
    endsAt: Number.isNaN(end.getTime())
      ? new Date().toISOString()
      : end.toISOString(),
    discountType: d.discountType,
    discountValue: Number(d.value),
    bundlePrice: Number(d.value),
    deliveryType: d.deliveryType,
    deliveryFee: Number(d.value),
    minimumOrderValue:
      d.minimumEnabled || d.type === "DELIVERY" ? Number(d.minimum) : 0,
    stockLimit:
      d.type === "FLASH_SALE" && d.stockEnabled ? Number(d.stock) : null,
    applicableLocations:
      d.type === "DELIVERY"
        ? [
            d.location === "NATIONAL"
              ? "NATIONAL"
              : `${d.location}:${d.location === "LOCAL" ? profile.city : profile.state}`,
          ]
        : [],
    products: selected,
    vendorProfile: profile,
  };
  function validate(stage: number) {
    if (
      stage >= 1 &&
      (!selected.length || selected.length !== d.selected.length)
    )
      return "Select at least one available product.";
    if (
      stage >= 1 &&
      selected.some((p) => p.status !== "ACTIVE" || p.quantity < 1)
    )
      return "Remove out-of-stock or unavailable products before continuing.";
    if (stage >= 2) {
      if (
        d.type === "BUNDLE_DEAL" &&
        (selected.length < 2 || !d.bundleName.trim())
      )
        return "Give the bundle a name and select at least two products.";
      const needsValue = d.type !== "DELIVERY" || d.deliveryType === "REDUCED";
      const value = Number(d.value);
      if (needsValue && (!Number.isSafeInteger(value) || value < 1))
        return "Enter a positive whole number for the offer value.";
      if (d.type === "PRICE_DISCOUNT" || d.type === "FLASH_SALE") {
        if (d.discountType === "PERCENTAGE" && value >= 100)
          return "Percentage discount must be below 100%.";
        if (
          selected.some(
            (p) =>
              discountPrice(p.unitPrice, d.discountType, value) <= 0 ||
              discountPrice(p.unitPrice, d.discountType, value) >= p.unitPrice,
          )
        )
          return "The offer price must be positive and lower than every selected product’s normal price.";
      }
      if (
        d.type === "BUNDLE_DEAL" &&
        value >= selected.reduce((sum, p) => sum + p.unitPrice, 0)
      )
        return "Bundle price must be lower than the individual total.";
      if (
        d.stockEnabled &&
        d.type === "FLASH_SALE" &&
        (!Number.isSafeInteger(Number(d.stock)) || Number(d.stock) < 1)
      )
        return "Enter a positive whole number for the stock limit.";
      if (
        (d.minimumEnabled || d.type === "DELIVERY") &&
        (!Number.isSafeInteger(Number(d.minimum)) || Number(d.minimum) < 0)
      )
        return "Enter a valid minimum order value.";
      if (
        d.type === "DELIVERY" &&
        d.location !== "NATIONAL" &&
        !(d.location === "LOCAL" ? profile.city : profile.state)
      )
        return "Add your store location before offering local or state delivery.";
    }
    if (stage >= 3 && !d.name.trim()) return "Enter an offer headline.";
    if (
      stage >= 4 &&
      d.scheduled &&
      (!d.date ||
        !d.time ||
        Number.isNaN(start.getTime()) ||
        start.getTime() <= Date.now())
    )
      return "Choose a future start date and time.";
    return "";
  }
  function next() {
    const message = validate(step);
    setError(message);
    if (!message) setStep((n) => n + 1);
  }
  async function save(draft = false) {
    if (busy) return;
    const message = draft ? "" : validate(4);
    if (message) {
      setError(message);
      return;
    }
    setBusy(true);
    setError("");
    try {
      let urls = mediaUrls;
      if (files.length) {
        const body = new FormData();
        files.forEach((f) => body.append("images", f));
        const uploaded = await sellerRequest<{ urls: string[] }>(
          `/vendors/${userId}/offers/media`,
          token,
          "POST",
          body,
        );
        urls = [...urls, ...uploaded.urls];
        setMediaUrls(urls);
        changeFiles([]);
      }
      const discount = d.type === "PRICE_DISCOUNT" || d.type === "FLASH_SALE";
      const payload = {
        type: d.type,
        productIds: d.selected,
        durationHours: d.duration,
        name: d.name.trim() || d.bundleName.trim() || undefined,
        description: d.description.trim(),
        mediaUrls: urls,
        intent: draft ? "DRAFT" : "PUBLISH",
        requestId,
        ...(d.scheduled ? { startsAt: preview.startsAt } : {}),
        ...(discount
          ? {
              discountType: d.discountType,
              ...(Number(d.value) > 0
                ? { discountValue: Number(d.value) }
                : {}),
              ...(d.type === "FLASH_SALE" &&
              d.stockEnabled &&
              Number(d.stock) > 0
                ? { stockLimit: Number(d.stock) }
                : {}),
              ...(d.minimumEnabled
                ? { minimumOrderValue: Number(d.minimum) }
                : {}),
            }
          : d.type === "BUNDLE_DEAL"
            ? {
                ...(Number(d.value) > 0
                  ? { bundlePrice: Number(d.value) }
                  : {}),
              }
            : {
                deliveryType: d.deliveryType,
                ...(d.deliveryType === "REDUCED" && Number(d.value) > 0
                  ? { deliveryFee: Number(d.value) }
                  : {}),
                minimumOrderValue: Number(d.minimum),
                applicableLocations: preview.applicableLocations,
              }),
      };
      const result = await sellerRequest<Offer>(
        `/vendors/${userId}/offers${draftId ? `/${draftId}` : ""}`,
        token,
        draftId ? "PUT" : "POST",
        payload,
      );
      setDraftId(result.id);
      if (draft) onSaved();
      else setSaved(true);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to save offer.",
      );
    } finally {
      setBusy(false);
    }
  }
  const progress = [1, 2, 2, 3, 4, 5, 5][step];
  const headings = [
    "What kind of offer is this?",
    "Select Products",
    "Set your offer details.",
    "Create your offer content.",
    "How long should this offer run?",
    "Review & Post",
    "",
  ];
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => (step ? setStep((n) => n - 1) : onCancel())}
          disabled={busy}
          className="flex items-center gap-2 text-2xl font-medium"
        >
          <ChevronLeft size={21} />
          Create Offer
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void save(true)}
          className="text-xs text-gray-500 underline"
        >
          Save as draft
        </button>
      </div>
      <div
        role="progressbar"
        aria-label="Create offer progress"
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={progress}
        className="mx-auto mb-14 mt-8 flex max-w-[850px] gap-2"
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={`h-[3px] flex-1 rounded-full ${n <= progress ? "bg-[#22b162]" : "bg-[#eee]"}`}
          />
        ))}
      </div>
      {headings[step] && (
        <div className="mb-8 text-center">
          <h1 className="text-base font-semibold">{headings[step]}</h1>
          {step === 0 && (
            <p className="mt-2 text-sm text-[#999]">
              Select the type of offer you want to run.
            </p>
          )}
          {step === 1 && (
            <p className="mt-2 text-sm text-[#999]">
              Which products are in this offer?
            </p>
          )}
          {step === 2 && d.type === "FLASH_SALE" && (
            <p className="mx-auto mt-2 max-w-[540px] text-sm leading-5 text-[#999]">
              Flash sales work best with a steep discount and a short window. A
              high saving and limited time give buyers a reason to act
              immediately.
            </p>
          )}
          {step === 3 && (
            <p className="mx-auto mt-2 max-w-[460px] text-sm leading-5 text-[#999]">
              This is what buyers will see when they discover your offer on the
              marketplace and offers feed.
            </p>
          )}
        </div>
      )}
      <fieldset disabled={busy} className="min-w-0 border-0 p-0">
        {step === 0 && (
          <div className="mx-auto grid max-w-[360px] grid-cols-2 gap-4">
            {kinds.map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={d.type === type}
                onClick={() => {
                  if (d.type !== type)
                    setD((prev) => ({
                      ...prev,
                      type,
                      value: "",
                      stockEnabled: false,
                    }));
                }}
                className={`relative flex aspect-square flex-col items-center justify-center gap-3 rounded-lg border px-5 text-sm ${d.type === type ? "border-[#22b162] shadow-[0_8px_30px_#00000006]" : "border-[#ededed]"}`}
              >
                {d.type === type && (
                  <span className="absolute left-2 top-2 h-3 w-3 rounded-full border-[3px] border-[#bce8cd] bg-[#22b162]" />
                )}
                <OfferIcon type={type} />
                <span>{offerLabels[type]}</span>
              </button>
            ))}
          </div>
        )}
        {step === 1 && (
          <OfferProductPicker
            products={products}
            selected={d.selected}
            onSelected={(ids) => update("selected", ids)}
            onRefresh={onRefresh}
          />
        )}
        {step === 2 && (
          <OfferDetailsFields draft={d} setDraft={setD} products={selected} />
        )}
        {step === 3 && (
          <OfferContentFields
            name={d.name}
            description={d.description}
            onName={(v) => update("name", v)}
            onDescription={(v) => update("description", v)}
            urls={mediaUrls}
            files={files}
            previews={previews}
            onUrls={setMediaUrls}
            onFiles={changeFiles}
            onError={setError}
          />
        )}
        {step === 4 && (
          <OfferScheduleFields
            draft={d}
            update={update}
            confirmed={scheduleConfirmed}
            onConfirmed={setScheduleConfirmed}
            onConfirm={() => {
              const message = validate(4);
              setError(message);
              if (!message) setScheduleConfirmed(true);
            }}
          />
        )}
        {step === 5 && <OfferBanner offer={preview} />}
        {step === 6 && <OfferProductPreview offer={preview} manage />}
      </fieldset>
      {error && (
        <p
          role="alert"
          className="mx-auto mt-6 max-w-[600px] text-center text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {!(step === 4 && d.scheduled && !scheduleConfirmed) && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            disabled={busy}
            className={primaryButton}
            onClick={() => (step === 6 ? void save() : next())}
          >
            {busy
              ? "Saving…"
              : step === 6
                ? "Post"
                : step === 2
                  ? "Next"
                  : "Continue"}
          </button>
        </div>
      )}
      {saved && (
        <OfferModal title="Offer posted" onClose={onSaved}>
          <div className="py-3 text-center">
            <span className="mx-auto mb-8 grid h-36 w-36 place-items-center rounded-full border-4 border-[#39d77c] bg-[#22b162] text-white">
              <Check size={35} />
            </span>
            <h3 className="text-2xl font-medium">
              {d.scheduled ? "Offer scheduled" : "Offer posted"}
            </h3>
            <p className="mt-2 text-sm text-[#999]">
              {d.scheduled
                ? "Your offer will go live at the scheduled time."
                : "Your offer has been posted"}
            </p>
            <button
              className="mt-6 text-sm text-green-700 underline"
              onClick={onSaved}
            >
              Back to offers
            </button>
          </div>
        </OfferModal>
      )}
    </div>
  );
}
