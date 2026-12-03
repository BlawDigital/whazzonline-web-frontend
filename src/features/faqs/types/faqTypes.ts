export type FaqCategory =
  | "Orders"
  | "Delivery"
  | "Payments"
  | "Returns"
  | "Marketplace"
  | "Vendors"
  | "Accounts";

export type ActiveCategory = "All" | FaqCategory;

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}
