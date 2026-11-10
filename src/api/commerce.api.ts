import { API_BASE_URL } from "../core/api/config";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { sessionFetch } from "../core/api/sessionFetch";

import type { RootState } from "../store/store";
import type {
  CheckoutReceipt,
  DeliveryAddress,
  PaymentMethod,
} from "../features/checkout/types/checkout";
import type {
  ReportIssueType,
  ReturnReason,
} from "../features/checkout/types/checkout";
import type {
  GuestCheckoutRequest,
  GuestCheckoutResponse,
} from "../dto/guest.dto";

export interface ServerCartItem {
  selectedColor?: string;
  selectedSize?: string;
  selectedVariants?: Record<string, string>;
  id: string;
  productId: string;
  vendorId: string;
  vendorName: string;
  name: string;
  imageUri: string;
  unitPrice: number;
  quantity: number;
  deliveryAddress: string;
}

export interface ServerOrder {
  invoices?: { id: string; number: string; status: string; total: number }[];
  id: string;
  status: string;
  total: number;
  createdAt?: string;
  completedAt?: string;
  buyerConfirmedAt?: string;
  trustedVendorIds?: string[];
  reviewableVendorIds?: string[];
  paymentStatus?: string;
  paymentMethod?: string;
  paymentSummary?: {
    subtotal: number;
    deliveryFee: number;
    serviceFee: number;
    itemCount: number;
  };
  returnStatus?: "requested";
  issueStatus?: "reported";
  deliveryAddress: string;
  items: ServerCartItem[];
}

export interface CartSnapshot {
  items: ServerCartItem[];
  ongoingOrders: ServerOrder[];
  completedOrders: ServerOrder[];
}
export type CheckoutQuote = {
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
    originalPrice: number | null;
    appliedOfferId?: string;
  }[];
  originalSubtotal: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  serviceFee: number;
  total: number;
  quotedAt: string;
};

export interface PaymentVerificationResponse {
  id: string;
  paymentStatus: string;
  status: string;
  total: number;
}
export const commerceApi = createApi({
  reducerPath: "commerceApi",
  baseQuery: fetchBaseQuery({
    fetchFn: sessionFetch,
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set("authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Cart"],
  endpoints: (builder) => ({
    getCart: builder.query<CartSnapshot, void>({
      query: () => "/buyer/cart",
      providesTags: ["Cart"],
    }),
    getCheckoutQuote: builder.query<
      CheckoutQuote,
      {
        items: { productId: string; quantity: number }[];
        deliveryAddress?: string;
        deliveryFee?: number;
      }
    >({
      query: (body) => ({ url: "/invoices/quote", method: "POST", body }),
      providesTags: ["Cart"],
    }),
    addCartItem: builder.mutation<ServerCartItem, Omit<ServerCartItem, "id">>({
      query: (body) => ({ url: "/buyer/cart", method: "POST", body }),
      invalidatesTags: ["Cart"],
    }),
    updateCartItem: builder.mutation<
      { id: string; quantity: number },
      { id: string; quantity: number }
    >({
      query: ({ id, quantity }) => ({
        url: `/buyer/cart/${id}`,
        method: "PATCH",
        body: { quantity },
      }),
      invalidatesTags: ["Cart"],
    }),
    removeCartItem: builder.mutation<void, string>({
      query: (id) => ({ url: `/buyer/cart/${id}`, method: "DELETE" }),
      invalidatesTags: ["Cart"],
    }),
    checkout: builder.mutation<
      CheckoutReceipt,
      {
        address: DeliveryAddress;
        idempotencyKey?: string;
        cartSelection: Array<{ cartItemId: string; quantity: number }>;
        paymentMethod: PaymentMethod;
      }
    >({
      query: (body) => ({ url: "/buyer/checkout", method: "POST", body }),
      invalidatesTags: ["Cart"],
    }),
    confirmOrderDelivery: builder.mutation<
      { id: string; completedAt: string; buyerConfirmedAt: string },
      string
    >({
      query: (id) => ({ url: `/buyer/orders/${id}`, method: "PATCH" }),
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(
            commerceApi.util.updateQueryData("getCart", undefined, (draft) => {
              const order = [
                ...draft.ongoingOrders,
                ...draft.completedOrders,
              ].find((row) => row.id === id);
              if (!order) return;
              Object.assign(order, data, { status: "delivered" });
              draft.ongoingOrders = draft.ongoingOrders.filter(
                (row) => row.id !== id,
              );
              if (!draft.completedOrders.some((row) => row.id === id))
                draft.completedOrders.unshift(order);
            }),
          );
        } catch {
          /* The order changes only after the server confirms receipt. */
        }
      },
      invalidatesTags: ["Cart"],
    }),
    addTrustee: builder.mutation<
      { id: string; vendorId: string; orderId: string; trustCount: number },
      { orderId: string; vendorId: string; reason: string }
    >({
      query: (body) => ({ url: "/buyer/trust-reviews", method: "POST", body }),
      async onQueryStarted(
        { orderId, vendorId },
        { dispatch, queryFulfilled },
      ) {
        try {
          await queryFulfilled;
          dispatch(
            commerceApi.util.updateQueryData("getCart", undefined, (draft) => {
              const order = [
                ...draft.completedOrders,
                ...draft.ongoingOrders,
              ].find((row) => row.id === orderId);
              if (order)
                order.trustedVendorIds = [
                  ...new Set([...(order.trustedVendorIds ?? []), vendorId]),
                ];
            }),
          );
        } catch {
          /* Keep the reminder available when saving fails. */
        }
      },
      invalidatesTags: ["Cart"],
    }),
    createReturn: builder.mutation<
      { id: string },
      {
        orderId: string;
        description: string;
        reason: ReturnReason;
        items: Array<{ itemId: string; productId: string; quantity: number }>;
      }
    >({
      query: (body) => ({ url: "/buyer/returns", method: "POST", body }),
      invalidatesTags: ["Cart"],
    }),
    reportOrderIssue: builder.mutation<
      { id: string },
      {
        orderId: string;
        itemId?: string;
        productId?: string;
        type: ReportIssueType;
        description: string;
      }
    >({
      query: (body) => ({ url: "/buyer/order-issues", method: "POST", body }),
      invalidatesTags: ["Cart"],
    }),
    guestCheckout: builder.mutation<
      GuestCheckoutResponse,
      GuestCheckoutRequest
    >({
      query: (body) => ({
        url: "/buyer/guest-checkout",
        method: "POST",
        body,
      }),
    }),
    verifyPaystackPayment: builder.query<PaymentVerificationResponse, string>({
      query: (reference) =>
        `/buyer/payment/verify/${encodeURIComponent(reference)}`,
    }),
  }),
});

export const {
  useGetCartQuery,
  useGetCheckoutQuoteQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useCheckoutMutation,
  useConfirmOrderDeliveryMutation,
  useAddTrusteeMutation,
  useCreateReturnMutation,
  useReportOrderIssueMutation,
  useGuestCheckoutMutation,
  useVerifyPaystackPaymentQuery,
} = commerceApi;
