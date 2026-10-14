export type OrderStatus =
  | "pending"
  | "processing"
  | "ready"
  | "out_for_delivery"
  | "delivered"
  | "rejected";
export interface OrderEvent {
  id: string;
  status: OrderStatus;
  createdAt: string;
  reason?: string | null;
}
export interface DeliveryBooking {
  id: string;
  serviceLevel: "standard" | "priority";
  status: string;
  provider: string;
  fee: number;
  etaMinutes: number;
  trackingCode: string;
  updatedAt: string;
  rider?: { name?: string; vehicle?: string; simulated?: boolean };
}
export interface SellerOrder {
  id: string;
  displayId: string;
  createdAt: string;
  status: OrderStatus;
  rejectionReason?: string | null;
  customer: {
    id: string;
    name: string;
    phone?: string | null;
    avatarUrl?: string | null;
  };
  deliveryAddress: string;
  latitude: number;
  longitude: number;
  items: {
    id: string;
    productId: string;
    name: string;
    imageUrl: string;
    quantity: number;
    unitPrice: number;
    variant?: string;
  }[];
  subtotal: number;
  total: number;
  paymentMethod: string;
  paymentStatus: string;
  invoiceId?: string;
  history: OrderEvent[];
  issues: {
    id: string;
    type: string;
    description: string;
    status: string;
    createdAt: string;
  }[];
  deliveryRequest?: DeliveryBooking | null;
}
export interface DeliveryInfo {
  mode: string;
  provider: string;
  available: boolean;
  status: string;
  statusLabel: string;
  etaLabel?: string | null;
  updatedAt?: string | null;
  request?: DeliveryBooking | null;
  coordinates?: { latitude: number; longitude: number } | null;
  timeline: OrderEvent[];
  quotes: {
    id: "standard" | "priority";
    name: string;
    description?: string;
    etaLabel: string;
    price: number;
    currency: string;
  }[];
}
export interface SupportTicket {
  id: string;
  orderId?: string | null;
  subject: string;
  category: string;
  status: string;
  updatedAt: string;
  messages?: {
    id: string;
    text?: string | null;
    direction: string;
    senderName: string;
    createdAt: string;
    attachments: { id: string; name: string; url: string }[];
  }[];
}

