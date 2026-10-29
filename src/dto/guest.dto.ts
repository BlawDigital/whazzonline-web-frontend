import type {
  DeliveryAddress,
  PaymentMethod,
} from "../features/checkout/types/checkout";

export interface GuestCheckoutRequest {
  idempotencyKey?: string;
  guestAccessToken?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: DeliveryAddress;
  paymentMethod: PaymentMethod;
  items: Array<{
    productId: string;
    quantity: number;
    selectedColor?: string;
    selectedSize?: string;
    selectedVariants?: Record<string, string>;
  }>;
}

export interface GuestCheckoutResponse {
  invoices: import("../features/invoices/invoiceApi").InvoiceBatch["invoices"];
  guestAccessToken?: string;
  id: string;
  paymentStatus: string;
  total: number;
  reference: string;
  authorizationUrl: null;
  paymentMethod: PaymentMethod;
}
