import { useState } from "react";
import { sellerRequest } from "../../api/sellerApi";
import type { SellerProduct } from "../../types/seller";

export function ProductOfferEditor({
  product,
  userId,
  token,
  onSaved,
  open,
  onOpenChange,
  hideTrigger = false,
}: {
  product: SellerProduct;
  userId: string;
  token: string;
  onSaved: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}) {
  const [internalEditing, setInternalEditing] = useState(false);
  const editing = open ?? internalEditing;
  const setEditing = onOpenChange ?? setInternalEditing;
  const [price, setPrice] = useState(String(product.unitPrice));
  const [duration, setDuration] = useState(24);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const offerPrice = Number(price);
      if (!Number.isFinite(offerPrice) || offerPrice < 1) {
        throw new Error("Enter a valid offer price.");
      }
      if (offerPrice >= product.unitPrice) {
        throw new Error("The offer price must be lower than the normal price.");
      }

      await sellerRequest(
        `/vendors/${userId}/offers`,
        token,
        "POST",
        {
          productIds: [product.id],
          type: "PRICE_DISCOUNT",
          discountType: "FIXED_AMOUNT",
          discountValue: product.unitPrice - offerPrice,
          durationHours: duration,
          intent: "PUBLISH",
        },
      );
      setEditing(false);
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to create this offer.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      {!hideTrigger && (
        <button
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] button-outline"
          disabled={product.status !== "ACTIVE"}
          onClick={() => {
            setPrice(String(product.unitPrice));
            setEditing(!editing);
            setError("");
          }}
        >
          {editing ? "Cancel offer editing" : "Create offer"}
        </button>
      )}
      {editing && (
        <form
          className="product-edit-form max-w-[640px] [margin:30px_auto] [border:1px_solid_#eee] rounded-[24px] p-[30px] [&_label]:block [&_label]:text-[13px] [&_label]:mb-[20px] [&_input]:block [&_input]:w-[100%] [&_input]:[background:#f5f5f5] [&_input]:rounded-[8px] [&_input]:mt-[8px] [&_input]:p-[14px] [&_textarea]:block [&_textarea]:w-[100%] [&_textarea]:[background:#f5f5f5] [&_textarea]:rounded-[8px] [&_textarea]:mt-[8px] [&_textarea]:p-[14px] [&_textarea]:min-h-[150px] [&_button]:w-[100%]"
          onSubmit={(e) => void save(e)}
        >
          <label>
            Offer price (₦)
            <input
              type="number"
              required
              min={1}
              max={product.unitPrice - 1}
              step={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </label>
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
          {error && <p role="alert">{error}</p>}
          <button
            className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
            disabled={busy}
          >
            {busy ? "Creating…" : "Create offer"}
          </button>
        </form>
      )}
    </section>
  );
}
