import { Plus, Trash2 } from "lucide-react";
import type { ProductDraft } from "../../utils/productDraft";
import { naira } from "../../api/sellerApi";
type Props = {
  draft: ProductDraft;
  change: <K extends keyof ProductDraft>(
    key: K,
    value: ProductDraft[K],
  ) => void;
};
export function ProductPricingFields({
  draft,
  change,
  suggestion,
  urls,
  setError,
}: Props & {
  suggestion?: { count: number; average: number };
  urls: string[];
  setError: (message: string) => void;
}) {
  return (
    <section className="product-form-card">
      <h2>Pricing &amp; Inventory</h2>
      <label className="seller-field">
        Actual Price per Unit
        <input
          required
          type="number"
          min={1}
          step={1}
          placeholder="₦ 0.00"
          value={draft.price}
          onChange={(event) => change("price", event.target.value)}
        />
      </label>
      {suggestion && (
        <aside className="price-suggestion">
          <strong>Price suggestion</strong>
          <p>
            {suggestion.count} similar marketplace listings have an average
            price of <span>{naira(suggestion.average)}</span>
          </p>
        </aside>
      )}
      <label className="seller-field">
        Promo Price (Optional)
        <div className="promo-row">
          <input
            disabled={!draft.promoEnabled}
            required={draft.promoEnabled}
            type="number"
            min={1}
            step={1}
            placeholder="₦ 0.00"
            value={draft.promoPrice}
            onChange={(event) => change("promoPrice", event.target.value)}
          />
          <input
            aria-label="Enable promo price"
            role="switch"
            aria-checked={draft.promoEnabled}
            type="checkbox"
            checked={draft.promoEnabled}
            onChange={(event) => change("promoEnabled", event.target.checked)}
          />
        </div>
      </label>
      {draft.promoEnabled && (
        <label className="seller-field">
          Promo duration
          <select
            value={draft.promoDuration}
            onChange={(event) =>
              change("promoDuration", Number(event.target.value) as 24 | 72)
            }
          >
            <option value={24}>24 hours</option>
            <option value={72}>72 hours</option>
          </select>
        </label>
      )}
      <label className="seller-field">
        Initial Quantity
        <div className="quantity-control">
          <button
            type="button"
            aria-label="Decrease initial quantity"
            disabled={draft.quantity === 0}
            onClick={() => change("quantity", draft.quantity - 1)}
          >
            −
          </button>
          <input
            aria-label="Initial quantity"
            type="number"
            min={0}
            step={1}
            required
            value={draft.quantity}
            onChange={(event) => change("quantity", Number(event.target.value))}
          />
          <button
            type="button"
            aria-label="Increase initial quantity"
            onClick={() => change("quantity", draft.quantity + 1)}
          >
            +
          </button>
        </div>
      </label>
      <h2 className="variant-title">Product Variants</h2>
      {draft.variants.map((item, index) => (
        <div className="variant-row" key={index}>
          <label>
            Type
            <input
              maxLength={80}
              required
              placeholder="XL – White"
              value={item.type ?? ""}
              onChange={(event) =>
                change(
                  "variants",
                  draft.variants.map((v, i) =>
                    i === index ? { ...v, type: event.target.value } : v,
                  ),
                )
              }
            />
          </label>
          <label>
            Color
            <input
              maxLength={80}
              placeholder="White"
              value={item.color ?? ""}
              onChange={(event) =>
                change(
                  "variants",
                  draft.variants.map((v, i) =>
                    i === index ? { ...v, color: event.target.value } : v,
                  ),
                )
              }
            />
          </label>
          <label>
            Size
            <input
              maxLength={80}
              placeholder="XL"
              value={item.size ?? ""}
              onChange={(event) =>
                change(
                  "variants",
                  draft.variants.map((v, i) =>
                    i === index ? { ...v, size: event.target.value } : v,
                  ),
                )
              }
            />
          </label>
          <label>
            Qty
            <input
              required
              type="number"
              min={0}
              step={1}
              value={item.quantity}
              onChange={(event) =>
                change(
                  "variants",
                  draft.variants.map((v, i) =>
                    i === index
                      ? { ...v, quantity: Number(event.target.value) }
                      : v,
                  ),
                )
              }
            />
          </label>
          <button
            type="button"
            aria-label={`Remove variant ${index + 1}`}
            onClick={() =>
              change(
                "variants",
                draft.variants.filter((_, i) => i !== index),
              )
            }
          >
            <Trash2 size={18} />
          </button>
        </div>
      ))}
      <button
        className="variant-add"
        type="button"
        onClick={() =>
          change("variants", [
            ...draft.variants,
            { type: "", color: "", size: "", quantity: 0 },
          ])
        }
      >
        <Plus size={16} /> Add variant
      </button>
      <label className="seller-field">Product Gallery</label>
      <div className="product-gallery">
        {urls.map((src, index) => (
          <div key={src}>
            <img src={src} alt={`Product image ${index + 1}`} />
            <button
              type="button"
              aria-label={`Remove image ${index + 1}`}
              onClick={() =>
                change(
                  "images",
                  draft.images.filter((_, i) => i !== index),
                )
              }
            >
              ×
            </button>
          </div>
        ))}
        {draft.images.length < 5 && (
          <label className="gallery-add">
            <Plus size={30} />
            <span>Add Image</span>
            <input
              type="file"
              aria-label="Add product images"
              multiple
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []);
                if (draft.images.length + files.length > 5) {
                  setError("Add up to five images.");
                  return;
                }
                if (
                  files.some(
                    (file) =>
                      !["image/png", "image/jpeg", "image/webp"].includes(
                        file.type,
                      ) || file.size > 5 * 1024 * 1024,
                  )
                ) {
                  setError("Choose PNG, JPEG, or WebP images up to 5MB each.");
                  return;
                }
                setError("");
                change("images", [...draft.images, ...files]);
                event.target.value = "";
              }}
            />
          </label>
        )}
      </div>
    </section>
  );
}
