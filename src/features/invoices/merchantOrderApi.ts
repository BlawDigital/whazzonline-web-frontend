import { invoiceApi, type InvoiceBatch } from "./invoiceApi";
export type InvoiceProduct = {
  id: string;
  name: string;
  category: string;
  imageUrls: string[];
  quantity: number;
  unitPrice: number;
  variants: unknown;
};
export type InvoiceBuyer = {
  name: string;
  email?: string;
  phone?: string;
  userId?: string;
};
export type InvoiceDelivery = {
  channel: "sms" | "email";
  destination: string;
  status: string;
};
export type MerchantOrderRequest = {
  requestId: string;
  guestAccessToken: string;
  buyer: InvoiceBuyer;
  channels: ("sms" | "email")[];
  deliveryAddress: string;
  deliveryFee: number;
  items: {
    productId: string;
    quantity: number;
    selectedVariants: Record<string, string>;
  }[];
  conversationId?: string;
};
export type MerchantOrderResult = InvoiceBatch & {
  deliveries: InvoiceDelivery[];
  invoice: {
    id: string;
    number: string;
    recipient: InvoiceBuyer;
    total: number;
    items: {
      name: string;
      quantity: number;
      unitPrice: number;
      selectedVariants?: Record<string, string>;
    }[];
  };
};
export type WalletOrder = {
  id: string;
  total: number;
  originalTotal: number;
  paymentMethod: string;
  walletPaidTotal: number | null;
  paymentStatus: string;
  deliveryAddress: string;
  invoices: { id: string; number: string; total: number; status: string }[];
};
export const merchantOrderApi = invoiceApi.injectEndpoints({
  endpoints: (builder) => ({
    orderProducts: builder.query<InvoiceProduct[], void>({
      query: () => "/merchant-payments/products",
      providesTags: ["Invoices"],
    }),
    invoiceBuyer: builder.query<InvoiceBuyer, string>({
      query: (id) =>
        `/merchant-payments/conversations/${encodeURIComponent(id)}/invoice-buyer`,
    }),
    createMerchantOrder: builder.mutation<
      MerchantOrderResult,
      MerchantOrderRequest
    >({
      query: (body) => ({
        url: "/merchant-payments/orders",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Invoices", "Cart"],
    }),
    walletState: builder.query<
      {
        availableBalance: number;
        pinConfigured: boolean;
        verificationChannels?: ("email" | "phone")[];
      },
      string
    >({
      query: (id) => `/users/${encodeURIComponent(id)}/wallet`,
      providesTags: ["Invoices"],
    }),
    walletOrder: builder.query<
      WalletOrder,
      { userId: string; orderId: string }
    >({
      query: ({ userId, orderId }) =>
        `/users/${encodeURIComponent(userId)}/wallet/orders/${encodeURIComponent(orderId)}`,
      providesTags: ["Invoices", "Cart"],
    }),
    walletChallenge: builder.mutation<
      { challengeId: string; destination: string },
      { userId: string; channel: "email" | "phone" }
    >({
      query: ({ userId, ...body }) => ({
        url: `/users/${encodeURIComponent(userId)}/wallet/pin/challenge`,
        method: "POST",
        body,
      }),
    }),
    saveWalletPin: builder.mutation<
      { configured: boolean },
      { userId: string; challengeId?: string; code?: string; pin: string }
    >({
      query: ({ userId, ...body }) => ({
        url: `/users/${encodeURIComponent(userId)}/wallet/pin`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Invoices"],
    }),
    payWallet: builder.mutation<
      { paid: boolean; orderId: string; total: number },
      {
        userId: string;
        orderId: string;
        pin: string;
        expectedTotal: number;
        requestId: string;
      }
    >({
      query: ({ userId, orderId, ...body }) => ({
        url: `/users/${encodeURIComponent(userId)}/wallet/orders/${encodeURIComponent(orderId)}/pay`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Invoices", "Cart"],
    }),
  }),
});
export const {
  useOrderProductsQuery,
  useInvoiceBuyerQuery,
  useCreateMerchantOrderMutation,
  useWalletStateQuery,
  useWalletOrderQuery,
  useWalletChallengeMutation,
  useSaveWalletPinMutation,
  usePayWalletMutation,
} = merchantOrderApi;
