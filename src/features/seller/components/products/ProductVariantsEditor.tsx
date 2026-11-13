import { Plus, Trash2 } from "lucide-react";
import {
  colorSwatch,
  normalizeOptionName,
  optionNames,
  type ProductVariant,
} from "../../../../shared/products/productOptions";

export function ProductVariantsEditor({
  variants,
  images,
  onChange,
}: {
  variants: ProductVariant[];
  images: string[];
  onChange: (variants: ProductVariant[]) => void;
}) {
  function update(index: number, patch: Partial<ProductVariant>) {
    onChange(variants.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  }
  return (
    <section className="mt-6 space-y-4">
      <h2 className="text-sm font-semibold">
        Product options{" "}
        <span className="font-normal text-gray-500">(optional)</span>
      </h2>
      <p className="text-xs leading-5 text-gray-500">
        Add each available combination with its stock. Use any size, such as 6.7
        inches, 42, or XL. Match photos to a combination to show buyers the
        right image when they select it.
      </p>
      <datalist id="variant-option-names">
        {optionNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>
      {variants.map((variant, index) => (
        <fieldset
          key={index}
          className="space-y-4 rounded-xl border border-gray-200 p-4"
        >
          <legend className="px-1 text-xs font-semibold">
            Combination {index + 1}
          </legend>
          <div className="grid grid-cols-2 gap-3 [&_label]:text-xs [&_input]:mt-2 [&_input]:min-h-11 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-gray-200 [&_input]:px-3">
            <label>
              Color
              <input
                maxLength={80}
                placeholder="Rose gold, lilac, midnight…"
                value={variant.color ?? ""}
                onChange={(e) => update(index, { color: e.target.value })}
              />
            </label>
            <label>
              Size or dimensions
              <input
                maxLength={80}
                placeholder="6.7 inches, 120 cm, XL…"
                value={variant.size ?? ""}
                onChange={(e) => update(index, { size: e.target.value })}
              />
            </label>
            <label>
              Option or add-on
              <input
                maxLength={80}
                placeholder="With charger, gift box…"
                value={variant.type ?? ""}
                onChange={(e) => update(index, { type: e.target.value })}
              />
            </label>
            <label>
              Stock
              <input
                required
                type="number"
                min={0}
                step={1}
                value={variant.quantity}
                onChange={(e) =>
                  update(index, { quantity: Number(e.target.value) })
                }
              />
            </label>
          </div>
          {variant.color && (
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span
                className="h-7 w-7 rounded-full border border-gray-200"
                style={{
                  background: colorSwatch(variant.color, variant.colorHex),
                }}
              />
              <label className="flex items-center gap-2">
                Exact swatch (optional)
                <input
                  aria-label={`Exact color for combination ${index + 1}`}
                  type="color"
                  value={variant.colorHex ?? "#808080"}
                  onChange={(e) => update(index, { colorHex: e.target.value })}
                />
              </label>
              {variant.colorHex && (
                <button
                  type="button"
                  className="text-gray-500 underline"
                  onClick={() => update(index, { colorHex: undefined })}
                >
                  Use color name
                </button>
              )}
            </div>
          )}
          {Object.entries(variant.options ?? {}).map(([name, value]) => (
            <div key={name} className="flex flex-wrap gap-2">
              <input
                aria-label={`Custom option name ${name} combination ${index + 1}`}
                list="variant-option-names"
                maxLength={80}
                defaultValue={name}
                className="min-h-11 w-36 flex-1 rounded-lg border border-gray-200 px-3 text-xs"
                onChange={(e) => e.target.setCustomValidity("")}
                onBlur={(e) => {
                  const next = normalizeOptionName(e.target.value);
                  if (
                    !next ||
                    (next !== name &&
                      Object.hasOwn(variant.options ?? {}, next)) ||
                    ["Color", "Size", "Option"].includes(next)
                  ) {
                    e.target.setCustomValidity(
                      "Use a unique custom option name. Color, Size and Option have their own fields.",
                    );
                    e.target.reportValidity();
                    return;
                  }
                  update(index, {
                    options: Object.fromEntries(
                      Object.entries(variant.options ?? {}).map(([k, v]) => [
                        k === name ? next : k,
                        v,
                      ]),
                    ),
                  });
                }}
              />
              <input
                aria-label={`${name} value combination ${index + 1}`}
                maxLength={1000}
                value={value}
                placeholder="Value, e.g. 256 GB"
                className="min-h-11 w-36 flex-1 rounded-lg border border-gray-200 px-3 text-xs"
                onChange={(e) =>
                  update(index, {
                    options: { ...variant.options, [name]: e.target.value },
                  })
                }
              />
              <button
                type="button"
                aria-label={`Remove ${name} combination ${index + 1}`}
                onClick={() =>
                  update(index, {
                    options: Object.fromEntries(
                      Object.entries(variant.options ?? {}).filter(
                        ([k]) => k !== name,
                      ),
                    ),
                  })
                }
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="text-xs text-green-700"
            onClick={() => {
              let name = "Custom option";
              for (let n = 2; Object.hasOwn(variant.options ?? {}, name); n++)
                name = `Custom option ${n}`;
              update(index, { options: { ...variant.options, [name]: "" } });
            }}
          >
            + Add specification choice (storage, material, add-on…)
          </button>
          <div>
            <p className="mb-2 text-xs text-gray-500">
              Match photos (optional; first selected photo opens first)
            </p>
            {!images.length && (
              <p className="text-xs text-gray-400">
                Upload gallery images below to match them here.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`Match image ${i + 1} to combination ${index + 1}`}
                  aria-pressed={variant.imageIndexes?.includes(i) ?? false}
                  className={`relative h-16 w-16 overflow-hidden rounded-lg border-2 ${variant.imageIndexes?.includes(i) ? "border-green-600" : "border-transparent"}`}
                  onClick={() =>
                    update(index, {
                      imageIndexes: variant.imageIndexes?.includes(i)
                        ? variant.imageIndexes.filter((v) => v !== i)
                        : [...(variant.imageIndexes ?? []), i],
                    })
                  }
                >
                  <img
                    src={src}
                    alt={`Image ${i + 1}`}
                    className="h-full w-full object-contain"
                  />
                  <span className="absolute bottom-0 right-0 bg-white px-1 text-xs">
                    {i + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="flex items-center gap-2 text-xs text-red-600"
            onClick={() => onChange(variants.filter((_, i) => i !== index))}
          >
            <Trash2 size={14} /> Remove combination
          </button>
        </fieldset>
      ))}
      <button
        type="button"
        disabled={variants.length >= 100}
        className="flex min-h-11 items-center gap-2 text-sm text-green-700"
        onClick={() =>
          onChange([...variants, { quantity: 0, imageIndexes: [] }])
        }
      >
        <Plus size={16} /> Add option combination
      </button>
    </section>
  );
}
