import { useState } from "react";
import { ImageCropDialog } from "../../../../shared/media/ImageCropDialog";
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
  suggestion?: {
    count: number;
    average: number;
  };
  urls: string[];
  setError: (message: string) => void;
}) {
  const [cropQueue, setCropQueue] = useState<File[]>([]);
  const [croppedFiles, setCroppedFiles] = useState<File[]>([]);
  const [editingImage, setEditingImage] = useState<number | null>(null);
  return (
    <section className="product-form-card [border:1px_solid_#ececec] rounded-[24px] [padding:20px_24px] min-w-0 min-h-[820px] [&_>_h1]:text-[17px] [&_>_h1]:font-normal [&_>_h2]:text-[17px] [&_>_h2]:font-normal [&_.seller-field]:text-[12px] [&_.seller-field]:mt-[22px] [&_.seller-field_input]:[background:#f4f4f4] [&_.seller-field_input]:text-[12px] [&_.seller-field_input]:min-h-[44px] [&_.seller-field_select]:[background:#f4f4f4] [&_.seller-field_select]:text-[12px] [&_.seller-field_select]:min-h-[44px] [&_.seller-field_textarea]:[background:#f4f4f4] [&_.seller-field_textarea]:text-[12px] [&_.seller-field_textarea]:min-h-[44px] [&_.seller-field_textarea]:h-[135px] max-[800px]:min-h-[0]">
      <h2>Pricing &amp; Inventory</h2>
      <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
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
        <aside className="price-suggestion [background:#f3faf6] rounded-[18px] mt-[18px] [padding:20px_30px] text-[12px] [&_p]:mt-[6px] [&_p]:[color:#687181] [&_span]:[color:#22b162]">
          <strong>Price suggestion</strong>
          <p>
            {suggestion.count} similar marketplace listings have an average
            price of <span>{naira(suggestion.average)}</span>
          </p>
        </aside>
      )}
      <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
        Promo Price (Optional)
        <div className="promo-row flex items-center gap-[13px] [&_input[type='checkbox']]:appearance-none [&_input[type='checkbox']]:rounded-[999px] [&_input[type='checkbox']]:w-[34px] [&_input[type='checkbox']]:min-h-[20px] [&_input[type='checkbox']]:h-[20px] [&_input[type='checkbox']]:p-[0] [&_input[type='checkbox']]:[background:#ccc] [&_input[type='checkbox']]:relative [&_input[type='checkbox']]:shrink-0 [&_input[type='checkbox']:checked]:[background:#28c66c] [&_input[type='checkbox']:after]:[content:''] [&_input[type='checkbox']:after]:absolute [&_input[type='checkbox']:after]:w-[16px] [&_input[type='checkbox']:after]:h-[16px] [&_input[type='checkbox']:after]:top-[2px] [&_input[type='checkbox']:after]:left-[2px] [&_input[type='checkbox']:after]:rounded-[50%] [&_input[type='checkbox']:after]:[background:white] [&_input[type='checkbox']:checked:after]:left-[16px]">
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
        <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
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
      <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
        Initial Quantity
        <div className="quantity-control flex gap-[10px] mt-[8px] [&_button]:rounded-[8px] [&_button]:[background:#f4f4f4] [&_button]:w-[23%] [&_button]:min-h-[44px] [&_button]:text-[18px] [&_button]:[color:#687181] [&_input]:mt-[0] [&_input]:text-center [&_input]:[flex:1] [&_input]:w-[40%]">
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
      <h2 className="variant-title mt-[25px]">Product Variants</h2>
      {draft.variants.map((item, index) => (
        <div
          className="variant-row [&_>_button]:[color:#ff6565] [&_>_button]:pb-[10px] grid [grid-template-columns:2fr_1fr_0.7fr_0.6fr_20px] gap-[8px] items-end mt-[22px] [&_label]:text-[10px] [&_label]:[color:#aaa] [&_label]:min-w-0 [&_input]:mt-[8px] [&_input]:[background:#f4f4f4] [&_input]:rounded-[8px] [&_input]:[padding:12px_8px] [&_input]:w-[100%] [&_input]:[color:#333] [&_input]:text-[11px] max-[800px]:[grid-template-columns:1.5fr_1fr_0.7fr_0.7fr_20px]"
          key={index}
        >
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
        className="variant-add flex items-center gap-[8px] [margin:18px_0] text-[11px] [color:#687181]"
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
      <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
        Product Gallery
      </label>
      <div className="product-gallery flex flex-wrap gap-[8px] mt-[8px] [&_>_div]:w-[130px] [&_>_div]:h-[130px] [&_>_div]:[background:#f7f7f7] [&_>_div]:rounded-[15px] [&_>_div]:relative [&_img]:w-[100%] [&_img]:h-[100%] [&_img]:object-cover [&_>_div_>_button]:absolute [&_>_div_>_button]:right-[7px] [&_>_div_>_button]:top-[5px] [&_>_div_>_button]:[background:white] [&_>_div_>_button]:rounded-[50%] [&_>_div_>_button]:h-[22px] [&_>_div_>_button]:w-[22px]">
        {urls.map((src, index) => (
          <div key={src} className="overflow-hidden">
            <img src={src} alt={`Product image ${index + 1}`} />
            <button
              type="button"
              className="!left-2 !bottom-2 !top-auto !right-auto !h-auto !w-auto !rounded-md px-2 py-1 text-xs"
              onClick={() => {
                setEditingImage(index);
                setCropQueue([draft.images[index]]);
              }}
            >
              Crop
            </button>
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
          <label className="gallery-add [&_input]:absolute [&_input]:[inset:0] [&_input]:w-[100%] [&_input]:h-[100%] [&_input]:[opacity:0] [&_input]:cursor-pointer w-[130px] h-[130px] [background:#f7f7f7] rounded-[15px] relative flex flex-col items-center justify-center [color:#aaa] gap-[4px] text-[12px] [&_svg]:[color:#777]">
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
                setCroppedFiles([]);
                setEditingImage(null);
                setCropQueue(files);
                event.target.value = "";
              }}
            />
          </label>
        )}
      </div>
      {cropQueue[0] && (
        <ImageCropDialog
          key={cropQueue[0].name + cropQueue.length}
          file={cropQueue[0]}
          onCancel={() => {
            setCropQueue([]);
            setCroppedFiles([]);
            setEditingImage(null);
          }}
          onConfirm={(file) => {
            if (editingImage !== null) {
              change(
                "images",
                draft.images.map((image, index) =>
                  index === editingImage ? file : image,
                ),
              );
              setEditingImage(null);
              setCropQueue([]);
            } else if (cropQueue.length > 1) {
              setCroppedFiles([...croppedFiles, file]);
              setCropQueue(cropQueue.slice(1));
            } else {
              change("images", [...draft.images, ...croppedFiles, file]);
              setCropQueue([]);
              setCroppedFiles([]);
            }
          }}
        />
      )}
      <p className="mt-3 text-xs text-gray-500">
        Product images use a square 1200 × 1200 frame. Crop each image before
        adding it.
      </p>
    </section>
  );
}
