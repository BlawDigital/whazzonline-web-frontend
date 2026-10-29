export type ProductVariant = {
  type?: string;
  color?: string;
  colorHex?: string;
  size?: string;
  quantity: number;
  imageIndexes?: number[];
  options?: Record<string, string>;
};

export const optionNames = [
  "Color",
  "Size",
  "Screen size",
  "Storage",
  "Memory",
  "Material",
  "Finish",
  "Capacity",
  "Length",
  "Width",
  "Weight",
  "Style",
  "Pattern",
  "Add-on",
  "Condition",
  "Model",
  "Power",
  "Voltage",
  "Scent",
  "Flavor",
];
export function normalizeOptionName(name: string) {
  const key = name
    .trim()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
  const aliases: Record<string, string> = {
    color: "Color",
    colors: "Color",
    colour: "Color",
    colours: "Color",
    size: "Size",
    sizes: "Size",
    "screen size": "Screen size",
    "screen sizes": "Screen size",
    "add on": "Add-on",
    "add ons": "Add-on",
    addon: "Add-on",
    addons: "Add-on",
  };
  return aliases[key] ?? key.replace(/\b\w/g, (c) => c.toUpperCase());
}
export function variantValues(variant: ProductVariant): Record<string, string> {
  return Object.fromEntries(
    Object.entries({
      ...(variant.color ? { Color: variant.color } : {}),
      ...(variant.size ? { Size: variant.size } : {}),
      ...(variant.type ? { Option: variant.type } : {}),
      ...variant.options,
    }).map(([key, value]) => [normalizeOptionName(key), value.trim()]),
  );
}
export function optionGroups(variants: ProductVariant[]) {
  const groups: Record<string, string[]> = {};
  for (const variant of variants)
    for (const [key, value] of Object.entries(variantValues(variant))) {
      groups[key] ??= [];
      if (!groups[key].some((v) => v.toLowerCase() === value.toLowerCase()))
        groups[key].push(value);
    }
  return groups;
}
// Choose an existing combination, keeping as many other choices as possible.
export function chooseVariant(
  variants: ProductVariant[],
  selected: number,
  key: string,
  value: string,
) {
  const current = variantValues(variants[selected] ?? { quantity: 0 });
  return (
    variants
      .map((variant, index) => ({
        index,
        variant,
        values: variantValues(variant),
      }))
      .filter((item) => item.values[key]?.toLowerCase() === value.toLowerCase())
      .sort((a, b) => {
        const score = (item: typeof a) =>
          Object.entries(current).filter(
            ([k, v]) => k !== key && item.values[k] === v,
          ).length *
            2 +
          Number(item.variant.quantity > 0);
        return score(b) - score(a);
      })[0]?.index ?? selected
  );
}
export function selectionKey(selection?: Record<string, string>) {
  return JSON.stringify(
    Object.entries(selection ?? {})
      .map(([k, v]) => [normalizeOptionName(k), v.trim().toLowerCase()])
      .sort(([a], [b]) => a.localeCompare(b)),
  );
}
export function cartProductKey(product: {
  id: string;
  selectedVariants?: Record<string, string>;
}) {
  return Object.keys(product.selectedVariants ?? {}).length
    ? `${product.id}:${selectionKey(product.selectedVariants)}`
    : product.id;
}
export function removeVariantImage(variants: ProductVariant[], index: number) {
  return variants.map((variant) => ({
    ...variant,
    imageIndexes: (variant.imageIndexes ?? [])
      .filter((i) => i !== index)
      .map((i) => (i > index ? i - 1 : i)),
  }));
}
export function colorSwatch(name: string, custom?: string) {
  if (custom && /^#[0-9a-f]{6}$/i.test(custom)) return custom;
  const key = name
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
  const colors: Record<string, string> = {
    rosegold: "#b76e79",
    lilac: "#c8a2c8",
    lavender: "#b7a5df",
    midnight: "#191e32",
    midnightblue: "#191970",
    starlight: "#f4ead5",
    spacegray: "#717378",
    spacegrey: "#717378",
    graphite: "#41424c",
    titanium: "#878681",
    naturaltitanium: "#b9b4a9",
    blacktitanium: "#3b3a3a",
    deserttitanium: "#c6a58d",
    champagne: "#f7e7ce",
    cream: "#fffdd0",
    nude: "#e3bc9a",
    burgundy: "#800020",
    wine: "#722f37",
    mustard: "#e1ad01",
    petrol: "#005f6a",
    peach: "#ffe5b4",
    mint: "#98ff98",
    olivegreen: "#808000",
    armygreen: "#4b5320",
    coffeebrown: "#6f4e37",
    multicolor:
      "linear-gradient(135deg,#f87171,#facc15,#4ade80,#60a5fa,#c084fc)",
    multicolour:
      "linear-gradient(135deg,#f87171,#facc15,#4ade80,#60a5fa,#c084fc)",
  };
  if (colors[key]) return colors[key];
  if (
    typeof CSS !== "undefined" &&
    CSS.supports("color", key) &&
    !["transparent", "inherit", "initial", "currentcolor", "unset"].includes(
      key,
    )
  )
    return key;
  if (/^#[0-9a-f]{3,8}$/i.test(name.trim())) return name.trim();
  return "repeating-linear-gradient(135deg,#ddd 0 4px,#f8f8f8 4px 8px)";
}
