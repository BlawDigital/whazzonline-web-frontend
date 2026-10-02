export const VENDOR_CATEGORY_OPTIONS = {
  "Automotive & Parts": ["Auto parts", "Motorcycles", "Vehicle accessories"],
  "Beauty & Personal Care": ["Cosmetics", "Hair care", "Skin care"],
  "Electronics & Appliances": ["Computers", "Home appliances", "Mobile phones"],
  "Fashion & Accessories": ["Bags", "Clothing", "Jewellery", "Shoes"],
  "Food & Beverages": ["Baked goods", "Drinks", "Groceries", "Restaurants"],
  "Home & Living": ["Furniture", "Home decor", "Kitchenware"],
  "Professional Services": [
    "Business services",
    "Creative services",
    "Repairs",
  ],
} as const;

export const VENDOR_CATEGORIES = Object.keys(VENDOR_CATEGORY_OPTIONS);

export function subCategoriesFor(category: string): string[] {
  return category in VENDOR_CATEGORY_OPTIONS
    ? [
        ...VENDOR_CATEGORY_OPTIONS[
          category as keyof typeof VENDOR_CATEGORY_OPTIONS
        ],
      ]
    : [];
}

export type VendorBankOption = {
  code: string;
  name: string;
  shortName: string;
};

export const VENDOR_BANKS: VendorBankOption[] = [
  { code: "011", name: "First Bank of Nigeria", shortName: "FirstBank" },
  { code: "50515", name: "Moniepoint MFB", shortName: "Moniepoint" },
  { code: "999992", name: "OPay", shortName: "OPay" },
  { code: "044", name: "Access Bank", shortName: "Access" },
  { code: "214", name: "First City Monument Bank", shortName: "FCMB" },
  { code: "070", name: "Fidelity Bank", shortName: "Fidelity" },
  { code: "058", name: "Guaranty Trust Bank", shortName: "GTCO" },
];
