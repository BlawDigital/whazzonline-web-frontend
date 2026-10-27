import {
  chooseVariant,
  colorSwatch,
  optionGroups,
  variantValues,
  type ProductVariant,
} from "./productOptions";

export function ProductOptionSelector({
  variants,
  selected,
  onSelect,
}: {
  variants: ProductVariant[];
  selected: number;
  onSelect: (index: number) => void;
}) {
  const values = variants[selected] ? variantValues(variants[selected]) : {};
  return (
    <div className="space-y-5">
      {Object.entries(optionGroups(variants)).map(([name, options]) => (
        <fieldset key={name}>
          <legend className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Select {name}
          </legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {options.map((value) => {
              const active =
                values[name]?.toLowerCase() === value.toLowerCase();
              const color = name === "Color";
              const available = variants.some(
                (v) =>
                  variantValues(v)[name]?.toLowerCase() ===
                    value.toLowerCase() && v.quantity > 0,
              );
              return (
                <button
                  type="button"
                  key={value}
                  aria-label={`Select ${value} ${name.toLowerCase()}`}
                  aria-pressed={active}
                  onClick={() =>
                    onSelect(chooseVariant(variants, selected, name, value))
                  }
                  className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-xs ${active ? "border-gray-900 bg-gray-50" : "border-gray-200"} ${available ? "" : "opacity-50"}`}
                >
                  {color && (
                    <span
                      className="h-6 w-6 shrink-0 rounded-full border border-black/15"
                      style={{
                        background: colorSwatch(
                          value,
                          variants.find(
                            (v) =>
                              v.color?.toLowerCase() === value.toLowerCase() ||
                              variantValues(v).Color?.toLowerCase() ===
                                value.toLowerCase(),
                          )?.colorHex,
                        ),
                      }}
                    />
                  )}
                  {value}
                  {!available && (
                    <span className="sr-only"> (out of stock)</span>
                  )}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}
