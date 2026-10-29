import type { Dispatch, SetStateAction } from "react";
import { MediaImage } from "../../shared/media/MediaImage";
import { assetUrl, naira } from "../seller/api/sellerApi";
import type { SellerProduct } from "../seller/types/seller";
import {
  discountPrice,
  type DiscountType,
  type OfferType,
} from "./offerModels";
import { fieldClass, panelClass, RadioRow } from "./OfferShared";
export type OfferDraft = {
  type: OfferType;
  selected: string[];
  discountType: DiscountType;
  value: string;
  bundleName: string;
  deliveryType: "FREE" | "REDUCED";
  minimum: string;
  minimumEnabled: boolean;
  stock: string;
  stockEnabled: boolean;
  location: "LOCAL" | "STATE" | "NATIONAL";
  name: string;
  description: string;
  duration: number;
  scheduled: boolean;
  date: string;
  time: string;
};
export function OfferDetailsFields({
  draft: d,
  setDraft,
  products,
}: {
  draft: OfferDraft;
  setDraft: Dispatch<SetStateAction<OfferDraft>>;
  products: SellerProduct[];
}) {
  const update = <K extends keyof OfferDraft>(key: K, value: OfferDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));
  const total = products.reduce((sum, p) => sum + p.unitPrice, 0);
  function amount(
    label: string,
    key: "value" | "minimum" | "stock",
    placeholder: string,
    min = 1,
  ) {
    return (
      <label className="block text-xs">
        {label}
        <input
          className={fieldClass}
          type="number"
          min={min}
          step="1"
          value={d[key]}
          placeholder={placeholder}
          onChange={(e) => update(key, e.target.value)}
        />
      </label>
    );
  }
  function toggle(
    label: string,
    enabled: "minimumEnabled" | "stockEnabled",
    description: string,
    key: "minimum" | "stock",
  ) {
    return (
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-medium">{label}</h3>
          <button
            type="button"
            role="switch"
            aria-checked={d[enabled]}
            aria-label={label}
            onClick={() => update(enabled, !d[enabled])}
            className={`flex h-5 w-9 items-center rounded-full p-0.5 ${d[enabled] ? "justify-end bg-[#2dcc65]" : "justify-start bg-gray-200"}`}
          >
            <span className="h-4 w-4 rounded-full bg-white" />
          </button>
        </div>
        {d[enabled] &&
          amount(
            description,
            key,
            key === "stock"
              ? "Maximum number of units"
              : "Minimum order value (₦)",
            key === "minimum" ? 0 : 1,
          )}
      </div>
    );
  }
  return (
    <div className={panelClass}>
      <div className="space-y-8">
        {d.type === "DELIVERY" ? (
          <>
            <fieldset className="space-y-2">
              <legend className="mb-4 text-base font-medium">
                Delivery offer type
              </legend>
              {(
                [
                  ["FREE", "Free delivery — buyer pays nothing"],
                  ["REDUCED", "Reduced delivery — set a flat delivery fee"],
                ] as const
              ).map(([value, label]) => (
                <RadioRow
                  key={value}
                  name="deliveryType"
                  value={value}
                  checked={d.deliveryType === value}
                  onChange={() => update("deliveryType", value)}
                >
                  {label}
                </RadioRow>
              ))}
            </fieldset>
            {d.deliveryType === "REDUCED" && (
              <div>
                <h3 className="mb-4 font-medium">If reduced delivery:</h3>
                {amount("Flat delivery fee for this offer", "value", "Input")}
              </div>
            )}
            <div>
              <h3 className="mb-4 font-medium">
                Minimum order value to qualify (optional)
              </h3>
              {amount(
                "Order value",
                "minimum",
                "₦ Input — e.g. orders above ₦5,000 get free delivery",
                0,
              )}
            </div>
            <fieldset className="space-y-2">
              <legend className="mb-4 text-base font-medium">
                Applicable locations
              </legend>
              {(
                [
                  ["LOCAL", "Local only — within my area"],
                  ["STATE", "State only — within my state"],
                  ["NATIONAL", "National — across Nigeria"],
                ] as const
              ).map(([value, label]) => (
                <RadioRow
                  key={value}
                  name="location"
                  value={value}
                  checked={d.location === value}
                  onChange={() => update("location", value)}
                >
                  {label}
                </RadioRow>
              ))}
            </fieldset>
          </>
        ) : d.type === "BUNDLE_DEAL" ? (
          <>
            <div>
              <h3 className="mb-4 text-base font-medium">Bundle details</h3>
              <label className="block text-xs">
                Name
                <input
                  className={fieldClass}
                  maxLength={60}
                  value={d.bundleName}
                  onChange={(e) => update("bundleName", e.target.value)}
                  placeholder={'Input — e.g. "Buy these together and save"'}
                />
              </label>
              <div className="mt-4">
                {amount(
                  "Bundle price",
                  "value",
                  "₦ Input — total price for the bundle",
                )}
              </div>
            </div>
            <h3 className="font-semibold">Bundle summary</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="rounded-lg border border-[#f0f0f0] p-2"
                >
                  <MediaImage
                    kind="product"
                    src={assetUrl(p.imageUrls[0])}
                    alt={p.name}
                    className="aspect-square w-full rounded-lg bg-[#f7f7f7] object-contain p-3"
                  />
                  <strong className="mt-3 block text-sm">
                    {naira(p.unitPrice)}
                  </strong>
                  <p className="mt-1 text-xs leading-5 text-gray-600">
                    {p.name}
                  </p>
                </div>
              ))}
            </div>
            <dl className="space-y-2 text-sm">
              {[
                ["Individual total", naira(total)],
                ["Bundle price", naira(Number(d.value) || 0)],
                [
                  "Buyer saves",
                  `${naira(Math.max(0, total - Number(d.value)))} (${total ? Math.max(0, Math.round(((total - Number(d.value)) / total) * 100)) : 0}% off)`,
                ],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3">
                  <dt className="text-gray-400">{label}:</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-xs text-gray-500">
              Each bundle contains one of every selected product.
            </p>
          </>
        ) : (
          <>
            <fieldset className="space-y-2">
              <legend className="mb-4 text-base font-medium">
                Discount type
              </legend>
              {(
                [
                  ["PERCENTAGE", "Percentage off — e.g. 20% off"],
                  ["FIXED_AMOUNT", "Fixed amount off — e.g. ₦500 off"],
                  [
                    "FIXED_PRICE",
                    "New fixed price — set a specific offer price",
                  ],
                ] as const
              ).map(([value, label]) => (
                <RadioRow
                  key={value}
                  name="discountType"
                  value={value}
                  checked={d.discountType === value}
                  onChange={() => update("discountType", value)}
                >
                  {label}
                </RadioRow>
              ))}
            </fieldset>
            <div>
              <h3 className="mb-4 text-base font-medium">Discount value</h3>
              {amount(
                d.discountType === "PERCENTAGE"
                  ? "Percentage (%)"
                  : "Amount (₦)",
                "value",
                "Type number",
              )}
            </div>
            {d.type === "FLASH_SALE" &&
              toggle(
                "Stock limit",
                "stockEnabled",
                "Maximum units available at the flash sale price",
                "stock",
              )}
            {toggle(
              "Minimum order value",
              "minimumEnabled",
              "Set a minimum order value to qualify for the offer price.",
              "minimum",
            )}
            <div>
              <h3 className="mb-4 text-base font-medium">Discount summary</h3>
              {products.map((p) => (
                <div key={p.id} className="mb-6 last:mb-0">
                  <MediaImage
                    kind="product"
                    src={assetUrl(p.imageUrls[0])}
                    alt={p.name}
                    className="mb-3 aspect-[2.5] w-full rounded-[20px] bg-[#f7f7f7] object-contain p-6"
                  />
                  <p className="text-[9px] text-gray-500">
                    SKU: {p.id.slice(0, 12).toUpperCase()}
                  </p>
                  <h4 className="mt-3 text-base font-semibold">{p.name}</h4>
                  <p className="mt-1 text-xs text-gray-500">{p.category}</p>
                  <p className="mt-3 text-sm">
                    <del className="mr-2 text-gray-300">
                      {naira(p.unitPrice)}
                    </del>
                    {naira(
                      Number(d.value)
                        ? discountPrice(
                            p.unitPrice,
                            d.discountType,
                            Number(d.value),
                          )
                        : p.unitPrice,
                    )}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
