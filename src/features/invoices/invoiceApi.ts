import { commerceApi } from "../../api/commerce.api";
export type Invoice = {
  walletPaymentTotal: number;
  walletPaymentAvailable: boolean;
  customerEmail?: string | null;
  customerPhone?: string | null;
  merchantProfileId?: string;
  recipient?: {
    name: string;
    email?: string;
    phone?: string;
    userId?: string;
  } | null;
  id: string;
  number: string;
  orderId: string;
  merchantId: string;
  merchantName: string;
  bank: { bankName: string; accountName: string; accountNumber: string };
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: string;
  status: "OPEN" | "PAYMENT_REPORTED" | "PAID" | "VOID";
  paymentMethod: string;
  createdAt: string;
  expiresAt: string;
  paidAt: string | null;
  paymentIssue?: string | null;
  receiptNumber: string | null;
  confirmationReference: string | null;
  customerName: string;
  deliveryAddress: string;
  isMerchant: boolean;
  secureCheckoutAvailable: boolean;
  items: {
    id: string;
    name: string;
    quantity: number;
    unitPrice: number;
    imageUri: string;
    selectedVariants?: Record<string, string>;
  }[];
  reports: {
    evidence?: { id: string; name: string; mime: string }[];
    id: string;
    reference: string;
    remitterName?: string | null;
    transferAmount?: number | null;
    note: string | null;
    status: string;
    createdAt: string;
    reviewNote: string | null;
  }[];
};
export type InvoiceBatch = {
  id: string;
  total: number;
  paymentStatus: string;
  paymentMethod: string;
  reference: string;
  authorizationUrl: string | null;
  invoices: {
    id: string;
    number: string;
    vendorId: string;
    total: number;
    status: string;
  }[];
  guestAccessToken?: string;
};
export function invoiceToken(id: string) {
  const hashToken = new URLSearchParams(window.location.hash.slice(1)).get(
    "token",
  );
  if (
    window.location.pathname === `/invoices/${id}` &&
    hashToken &&
    /^[a-f0-9]{64}$/.test(hashToken)
  )
    return hashToken;
  try {
    return sessionStorage.getItem(`invoice-token:${id}`) ?? undefined;
  } catch {
    return undefined;
  }
}
export function storeInvoices(batch: InvoiceBatch) {
  try {
    sessionStorage.setItem(`invoice-batch:${batch.id}`, JSON.stringify(batch));
    for (const invoice of batch.invoices)
      if (batch.guestAccessToken)
        sessionStorage.setItem(
          `invoice-token:${invoice.id}`,
          batch.guestAccessToken,
        );
  } catch {
    /* The guest invoice link also includes the access token. */
  }
}
const headers = (id: string) =>
  invoiceToken(id) ? { "x-invoice-token": invoiceToken(id)! } : undefined;
export const invoiceApi = commerceApi
  .enhanceEndpoints({ addTagTypes: ["Invoices"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getInvoice: builder.query<Invoice, string>({
        query: (id) => ({
          url: `/invoices/${encodeURIComponent(id)}`,
          headers: headers(id),
        }),
        providesTags: ["Invoices"],
      }),
      reportTransfer: builder.mutation<
        Invoice,
        {
          id: string;
          requestId: string;
          reference: string;
          note: string;
          evidence?: File[];
          remitterName?: string;
          transferAmount?: number;
        }
      >({
        query: ({ id, evidence, ...fields }) => {
          const body = new FormData();
          Object.entries(fields).forEach(([key, value]) =>
            value === undefined ? undefined : body.append(key, String(value)),
          );
          evidence?.forEach((file) => body.append("evidence", file));
          return {
            url: `/invoices/${encodeURIComponent(id)}/transfer-report`,
            method: "POST",
            headers: headers(id),
            body,
          };
        },
        invalidatesTags: ["Invoices", "Cart"],
      }),
      confirmInvoice: builder.mutation<
        Invoice,
        { id: string; reference: string; received: true }
      >({
        query: ({ id, ...body }) => ({
          url: `/invoices/${encodeURIComponent(id)}/confirm`,
          method: "POST",
          body,
        }),
        invalidatesTags: ["Invoices", "Cart"],
      }),
      rejectTransfer: builder.mutation<
        Invoice,
        { id: string; reportId: string; note: string }
      >({
        query: ({ id, ...body }) => ({
          url: `/invoices/${encodeURIComponent(id)}/reject-transfer`,
          method: "POST",
          body,
        }),
        invalidatesTags: ["Invoices"],
      }),
      cancelInvoice: builder.mutation<void, string>({
        query: (id) => ({
          url: `/invoices/${encodeURIComponent(id)}/cancel`,
          method: "POST",
        }),
        invalidatesTags: ["Invoices", "Cart"],
      }),
      secureInvoiceCheckout: builder.mutation<{ url: string }, string>({
        query: (id) => ({
          url: `/invoices/${encodeURIComponent(id)}/secure-checkout`,
          method: "POST",
          headers: headers(id),
        }),
      }),
      verifyInvoice: builder.mutation<{ paid: boolean }, string>({
        query: (id) => ({
          url: `/invoices/${encodeURIComponent(id)}/verify`,
          method: "POST",
          headers: headers(id),
        }),
        invalidatesTags: ["Invoices", "Cart"],
      }),
      merchantPaymentStatus: builder.query<
        {
          enabled: boolean;
          bank: {
            bankName: string | null;
            accountName: string | null;
            accountNumber: string | null;
          };
          connection: { id: string; mode: string; createdAt: string } | null;
          webhookUrl: string;
        },
        void
      >({ query: () => "/merchant-payments", providesTags: ["Invoices"] }),
      connectMerchantPayment: builder.mutation<void, { secretKey: string }>({
        query: (body) => ({
          url: "/merchant-payments/connect",
          method: "POST",
          body,
        }),
        invalidatesTags: ["Invoices"],
      }),
      disconnectMerchantPayment: builder.mutation<void, void>({
        query: () => ({ url: "/merchant-payments/connect", method: "DELETE" }),
        invalidatesTags: ["Invoices"],
      }),
      invoiceProducts: builder.query<
        { id: string; name: string; unitPrice: number; quantity: number }[],
        void
      >({ query: () => "/merchant-payments/products" }),
      sendChatInvoice: builder.mutation<
        InvoiceBatch,
        {
          conversationId: string;
          requestId: string;
          items: { productId: string; quantity: number }[];
          deliveryAddress: string;
          deliveryFee: number;
        }
      >({
        query: ({ conversationId, ...body }) => ({
          url: `/merchant-payments/conversations/${encodeURIComponent(conversationId)}/invoice`,
          method: "POST",
          body,
        }),
        invalidatesTags: ["Invoices", "Cart"],
      }),
    }),
  });
export const {
  useGetInvoiceQuery,
  useReportTransferMutation,
  useConfirmInvoiceMutation,
  useRejectTransferMutation,
  useCancelInvoiceMutation,
  useSecureInvoiceCheckoutMutation,
  useVerifyInvoiceMutation,
  useMerchantPaymentStatusQuery,
  useConnectMerchantPaymentMutation,
  useDisconnectMerchantPaymentMutation,
  useInvoiceProductsQuery,
  useSendChatInvoiceMutation,
} = invoiceApi;
