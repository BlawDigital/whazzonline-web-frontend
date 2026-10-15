export type CartTab = "new" | "ongoing" | "completed";

export type PaymentMethod =
  "wallet" | "card" | "bank" | "bnpl" | "pay_on_delivery";

export interface DeliveryAddress {
  label: string;
  latitude: number;
  longitude: number;
}

export interface CheckoutReceipt {
  invoices: import("../../invoices/invoiceApi").InvoiceBatch["invoices"];
  guestAccessToken?: string;
  id: string;
  paymentStatus: "pending" | "paid";
  paymentMethod: PaymentMethod;
  total: number;
  reference: string;
  authorizationUrl: string | null;
}

export interface OrderPreview {
  invoices?: { id: string; number: string; status: string; total: number }[];
  id: string;
  status: "ongoing" | "completed";
  total: number;
  itemCount: number;
  name: string;
  image: string;
  deliveryAddress: string;
  items: OrderLineItem[];
}

export interface OrderLineItem {
  id: string;
  productId: string;
  name: string;
  image: string;
  quantity: number;
  unitPrice: number;
}

export type ReturnReason =
  | "Item is damaged or defective"
  | "Item received is different from what was ordered"
  | "Wrong size or variant received"
  | "Item is of poor quality"
  | "Item arrived too late"
  | "I changed my mind"
  | "Duplicate order placed by mistake"
  | "Other — I’ll describe it below";

export type ReportIssueType =
  | "Damaged item"
  | "Wrong product"
  | "Counterfeit product"
  | "Unmatched product";
