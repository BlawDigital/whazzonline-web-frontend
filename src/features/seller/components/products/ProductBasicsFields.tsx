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
    <section className="product-form-card">
      <h1>Basic Information</h1>
      <label className="seller-field">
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
      <div className="product-category-row">
        <label className="seller-field">
          Sub-category 1
          <select
            required
            value={draft.subCategory1}
            onChange={(event) => change("subCategory1", event.target.value)}
          >
            <option value="">Select category</option>
            {subCategoriesFor(draft.mainCategory).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="seller-field">
          Product Sub-category 2
          <input
            maxLength={120}
            placeholder="Enter sub-category"
            value={draft.subCategory2}
            onChange={(event) => change("subCategory2", event.target.value)}
          />
        </label>
      </div>
      <label className="seller-field">
        Product name
        <input
          required
          maxLength={160}
          placeholder="Jordan air sneakers"
          value={draft.name}
          onChange={(event) => change("name", event.target.value)}
        />
      </label>
      <label className="seller-field">
        Description
        <textarea
          required
          maxLength={3000}
          placeholder="Write a detailed description of your product features, materials, and benefits…"
          value={draft.description}
          onChange={(event) => change("description", event.target.value)}
        />
      </label>
      <h2 className="spec-title">Specification</h2>
      {draft.specifications.map((item, index) => (
        <div className="spec-row" key={index}>
          <input
            required
            maxLength={80}
            aria-label={`Specification ${index + 1} name`}
            placeholder="Name, e.g. Style"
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
      <div className="spec-add">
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
