export type FaqCategory = "Orders" | "Delivery" | "Payments" | "Returns";

export type ActiveCategory = "All" | FaqCategory;

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}
