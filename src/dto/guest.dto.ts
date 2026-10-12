import type { DeliveryAddress, PaymentMethod } from "../features/checkout/types/checkout";

export interface GuestCheckoutRequest {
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
  id: string;
  paymentStatus: string;
  total: number;
  reference: string;
  authorizationUrl: string;
}