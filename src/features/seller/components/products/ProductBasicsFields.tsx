import {
  optionNames,
  normalizeOptionName,
} from "../../../../shared/products/productOptions";
import { Plus, Trash2 } from "lucide-react";
import type { ProductDraft } from "../../utils/productDraft";
import { VENDOR_CATEGORIES, subCategoriesFor } from "../../data/storeOptions";
type Props = {
  draft: ProductDraft;
  change: <K extends keyof ProductDraft>(
    key: K,
    value: ProductDraft[K],
  ) => void;
};
export function ProductBasicsFields({ draft, change }: Props) {
  return (
    <section className="product-form-card [border:1px_solid_#ececec] rounded-[24px] [padding:20px_24px] min-w-0 min-h-[820px] [&_>_h1]:text-[17px] [&_>_h1]:font-normal [&_>_h2]:text-[17px] [&_>_h2]:font-normal [&_.seller-field]:text-[12px] [&_.seller-field]:mt-[22px] [&_.seller-field_input]:[background:#f4f4f4] [&_.seller-field_input]:text-[12px] [&_.seller-field_input]:min-h-[44px] [&_.seller-field_select]:[background:#f4f4f4] [&_.seller-field_select]:text-[12px] [&_.seller-field_select]:min-h-[44px] [&_.seller-field_textarea]:[background:#f4f4f4] [&_.seller-field_textarea]:text-[12px] [&_.seller-field_textarea]:min-h-[44px] [&_.seller-field_textarea]:h-[135px] max-[800px]:min-h-[0]">
      <h1>Basic Information</h1>
      <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
        Product name
        <input
          required
          maxLength={160}
          placeholder="Jordan air sneakers"
          value={draft.name}
          onChange={(event) => change("name", event.target.value)}
        />
      </label>
      <div className="grid grid-cols-2 gap-[18px] max-[800px]:gap-[10px]">
        <label className="seller-field block mt-[22px] text-[13px] leading-[1.5]">
          Brand (optional)
          <input
            maxLength={80}
            placeholder="e.g. Apple"
            value={draft.brand}
            onChange={(event) => change("brand", event.target.value)}
            className="mt-2 w-full rounded-[9px] px-3 py-3"
          />
        </label>
        <label className="seller-field block mt-[22px] text-[13px] leading-[1.5]">
          Condition
          <select
            value={draft.condition}
            onChange={(event) =>
              change(
                "condition",
                event.target.value as ProductDraft["condition"],
              )
            }
            className="mt-2 w-full rounded-[9px] px-3 py-3"
          >
            <option value="">Not specified</option>
            <option value="NEW">New</option>
            <option value="USED">Used</option>
            <option value="REFURBISHED">Refurbished</option>
          </select>
        </label>
      </div>
      <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
        Description
        <textarea
          required
          maxLength={3000}
          placeholder="Write a detailed description of your product features, materials, and benefits…"
          value={draft.description}
          onChange={(event) => change("description", event.target.value)}
        />
      </label>
      <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
        Product main category
        <select
          required
          value={draft.mainCategory}
          onChange={(event) => {
            change("mainCategory", event.target.value);
            change("subCategory1", "");
            change("subCategory2", "");
          }}
        >
          <option value="">Select category</option>
          {VENDOR_CATEGORIES.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </label>
      <div className="product-category-row grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
          Sub-category
          <select
            required
            value={draft.subCategory1}
            onChange={(event) => {
              change("subCategory1", event.target.value);
              change("subCategory2", "");
            }}
          >
            <option value="">Select category</option>
            {subCategoriesFor(draft.mainCategory).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="seller-field block mt-[22px] text-[13px] leading-[1.5] [&_input]:w-[100%] [&_input]:[border:0] [&_input]:[background:#f8f8f8] [&_input]:rounded-[9px] [&_input]:[padding:13px_12px] [&_input]:mt-[8px] [&_input]:min-h-[48px] [&_input]:[color:#262626] [&_input]:text-[13px] [&_select]:w-[100%] [&_select]:[border:0] [&_select]:[background:#f8f8f8] [&_select]:rounded-[9px] [&_select]:[padding:13px_12px] [&_select]:mt-[8px] [&_select]:min-h-[48px] [&_select]:[color:#262626] [&_select]:text-[13px] [&_textarea]:w-[100%] [&_textarea]:[border:0] [&_textarea]:[background:#f8f8f8] [&_textarea]:rounded-[9px] [&_textarea]:[padding:13px_12px] [&_textarea]:mt-[8px] [&_textarea]:min-h-[110px] [&_textarea]:[color:#262626] [&_textarea]:text-[13px] [&_textarea]:resize-y [&_input::placeholder]:[color:#a8a8a8] [&_textarea::placeholder]:[color:#a8a8a8] [&_small]:block [&_small]:[color:#828282] [&_small]:mt-[8px] [&_small]:text-[11px]">
          Product type
          <input
            required
            minLength={3}
            maxLength={40}
            placeholder="e.g. Running shoes"
            value={draft.subCategory2}
            onChange={(event) => change("subCategory2", event.target.value)}
          />
          <small>3–40 characters</small>
        </label>
      </div>
      <datalist id="product-specification-names">
        {optionNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      <h2 className="spec-title mt-[28px] text-[12px]!">Specification</h2>
      {draft.specifications.map((item, index) => (
        <div
          className="spec-row flex gap-[8px] mt-[15px] [&_input]:[background:#f4f4f4] [&_input]:rounded-[8px] [&_input]:p-[10px] [&_input]:w-[43%] [&_input]:text-[11px] [&_button]:[color:#ff6565]"
          key={index}
        >
          <input
            required
            maxLength={80}
            aria-label={`Specification ${index + 1} name`}
            list="product-specification-names"
            onBlur={() =>
              change(
                "specifications",
                draft.specifications.map((spec, i) =>
                  i === index
                    ? { ...spec, name: normalizeOptionName(spec.name) }
                    : spec,
                ),
              )
            }
            placeholder="Search or enter a specification"
            value={item.name}
            onChange={(event) =>
              change(
                "specifications",
                draft.specifications.map((spec, i) =>
                  i === index ? { ...spec, name: event.target.value } : spec,
                ),
              )
            }
          />
          <input
            required
            maxLength={1000}
            aria-label={`Specification ${index + 1} value`}
            placeholder="Details"
            value={item.value}
            onChange={(event) =>
              change(
                "specifications",
                draft.specifications.map((spec, i) =>
                  i === index ? { ...spec, value: event.target.value } : spec,
                ),
              )
            }
          />
          <button
            type="button"
            aria-label="Remove specification"
            onClick={() =>
              change(
                "specifications",
                draft.specifications.filter((_, i) => i !== index),
              )
            }
          >
            <Trash2 size={18} />
          </button>
        </div>
      ))}
      <div className="spec-add [border-top:1px_dashed_#eee] flex justify-center [margin:23px_12%] [&_button]:flex [&_button]:items-center [&_button]:gap-[6px] [&_button]:mt-[-12px] [&_button]:[padding:4px_12px] [&_button]:[background:white] [&_button]:[box-shadow:0_5px_20px_#00000009] [&_button]:rounded-[5px] [&_button]:text-[10px]">
        <button
          type="button"
          onClick={() =>
            change("specifications", [
              ...draft.specifications,
              { name: "", value: "" },
            ])
          }
        >
          <Plus size={12} /> Add Specification
        </button>
      </div>
    </section>
  );
}
