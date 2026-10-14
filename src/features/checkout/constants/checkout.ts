// Keep the summary aligned with CommerceService's current checkout fees.
export const DELIVERY_FEE = 0;
export const SERVICE_CHARGE = 0;

export const RETURN_REASONS = [
  "Item is damaged or defective",
  "Item received is different from what was ordered",
  "Wrong size or variant received",
  "Item is of poor quality",
  "Item arrived too late",
  "I changed my mind",
  "Duplicate order placed by mistake",
  "Other — I’ll describe it below",
] as const;

export const REPORT_ISSUE_TYPES = [
  "Damaged item",
  "Wrong product",
  "Counterfeit product",
  "Unmatched product",
] as const;


