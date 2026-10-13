import { useState } from "react";
import { sellerRequest } from "../../api/sellerApi";
import type { SellerProduct } from "../../types/seller";
export function ProductOfferEditor({
  product,
  userId,
  token,
  onSaved,
}: {
  product: SellerProduct;
  userId: string;
  token: string;
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState(24);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/vendors/${userId}/products/${product.id}/offer`,
        token,
        "POST",
        { promoPrice: Number(price), durationHours: duration },
      );
      setEditing(false);
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update promotion.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section>
      <button
        className="seller-button outline"
        disabled={product.status !== "ACTIVE"}
        onClick={() => {
          setPrice(String(product.promoPrice ?? ""));
          setEditing(!editing);
          setError("");
        }}
      >
        {editing
          ? "Cancel promotion editing"
          : product.promoPrice
            ? "Edit promotion"
            : "Add promotion"}
      </button>
      {editing && (
        <form className="product-edit-form" onSubmit={(e) => void save(e)}>
          <label>
            Promo price (₦)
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
          <button className="seller-button green" disabled={busy}>
            {busy ? "Saving…" : "Save promotion"}
          </button>
        </form>
      )}
    </section>
  );
}
