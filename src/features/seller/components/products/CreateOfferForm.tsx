import { useState } from "react";
import { sellerRequest, naira } from "../../api/sellerApi";
import type { SellerProduct } from "../../types/seller";
export function CreateOfferForm({
  products,
  userId,
  token,
  onSaved,
  onCancel,
}: {
  products: SellerProduct[];
  userId: string;
  token: string;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [type, setType] = useState("PRICE_DISCOUNT");
  const [selected, setSelected] = useState<string[]>([]);
  const [duration, setDuration] = useState(24);
  const [name, setName] = useState("");
  const [discountType, setDiscountType] = useState("PERCENTAGE");
  const [value, setValue] = useState("");
  const [deliveryType, setDeliveryType] = useState("FREE");
  const [minimum, setMinimum] = useState("0");
  const [locations, setLocations] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const discount = type === "PRICE_DISCOUNT" || type === "FLASH_SALE";
    try {
      await sellerRequest(`/vendors/${userId}/offers`, token, "POST", {
        type,
        productIds: selected,
        durationHours: duration,
        ...(name ? { name } : {}),
        ...(discount
          ? { discountType, discountValue: Number(value) }
          : type === "BUNDLE_DEAL"
            ? { bundlePrice: Number(value) }
            : {
                deliveryType,
                ...(deliveryType === "REDUCED"
                  ? { deliveryFee: Number(value) }
                  : {}),
                minimumOrderValue: Number(minimum),
                applicableLocations: locations
                  .split(",")
                  .map((x) => x.trim())
                  .filter(Boolean),
              }),
      });
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to create offer.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="product-edit-form" onSubmit={(e) => void save(e)}>
      <h2>Create offer</h2>
      <label>
        Offer type
        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setValue("");
          }}
        >
          {[
            ["PRICE_DISCOUNT", "Price discount"],
            ["FLASH_SALE", "Flash sale"],
            ["BUNDLE_DEAL", "Bundle deal"],
            ["DELIVERY", "Delivery offer"],
          ].map(([v, label]) => (
            <option key={v} value={v}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Offer name
        <input
          value={name}
          required={type === "BUNDLE_DEAL"}
          maxLength={80}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <fieldset>
        <legend>Select products</legend>
        {products
          .filter((p) => p.status === "ACTIVE")
          .map((p) => (
            <label key={p.id}>
              <input
                type="checkbox"
                disabled={p.quantity < 1}
                checked={selected.includes(p.id)}
                onChange={(e) =>
                  setSelected(
                    e.target.checked
                      ? [...selected, p.id]
                      : selected.filter((id) => id !== p.id),
                  )
                }
              />
              {p.name} · {naira(p.unitPrice)} · {p.quantity} in stock
            </label>
          ))}
      </fieldset>
      {(type === "PRICE_DISCOUNT" || type === "FLASH_SALE") && (
        <label>
          Discount type
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value)}
          >
            <option value="PERCENTAGE">Percentage</option>
            <option value="FIXED_AMOUNT">Amount off (₦)</option>
            <option value="FIXED_PRICE">Offer price (₦)</option>
          </select>
        </label>
      )}
      {type === "DELIVERY" && (
        <>
          <label>
            Delivery type
            <select
              value={deliveryType}
              onChange={(e) => setDeliveryType(e.target.value)}
            >
              <option value="FREE">Free delivery</option>
              <option value="REDUCED">Reduced delivery fee</option>
            </select>
          </label>
          <label>
            Minimum order value (₦)
            <input
              type="number"
              min={0}
              step={1}
              value={minimum}
              onChange={(e) => setMinimum(e.target.value)}
            />
          </label>
          <label>
            Applicable locations (comma separated)
            <input
              value={locations}
              onChange={(e) => setLocations(e.target.value)}
            />
          </label>
        </>
      )}
      {(type !== "DELIVERY" || deliveryType === "REDUCED") && (
        <label>
          {type === "BUNDLE_DEAL"
            ? "Bundle price (₦)"
            : type === "DELIVERY"
              ? "Delivery fee (₦)"
              : discountType === "PERCENTAGE"
                ? "Discount (%)"
                : "Discount value (₦)"}
          <input
            required
            type="number"
            min={1}
            step={1}
            max={
              (type === "PRICE_DISCOUNT" || type === "FLASH_SALE") &&
              discountType === "PERCENTAGE"
                ? 99
                : undefined
            }
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </label>
      )}
      <label>
        Duration
        <select
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
        >
          <option value={24}>24 hours</option>
          <option value={72}>72 hours</option>
        </select>
      </label>
      {error && (
        <p role="alert" className="seller-error">
          {error}
        </p>
      )}
      <div className="flex gap-3">
        <button
          className="seller-button green"
          disabled={busy || !selected.length}
        >
          {busy ? "Publishing…" : "Publish offer"}
        </button>
        <button
          type="button"
          className="seller-button outline"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
