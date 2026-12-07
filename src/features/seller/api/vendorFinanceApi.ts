import { API_BASE_URL } from "../../../core/api/config";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { sessionFetch } from "../../../core/api/sessionFetch";
import type { RootState } from "../../../store/store";

export type VendorFinance = {
  availableBalance: number;
  completedPayouts: number;
  grossSales: number;
  netEarnings: number;
  pendingPayouts: number;
  totalSales: number;
  platformFees: number;
  platformFeePercent: number;
  minimumWithdrawalAmount: number;
  paymentModel: string;
  storeName: string;
  paystackConnected: boolean;

  bankAccount: {
    accountName: string | null;
    accountNumber: string | null;
    bankCode: string | null;
    bankName: string | null;
  };

  monthlyGrowth: {
    amount: number;
    label: string;
  }[];

  recentEarnings: {
    amount: number;
    createdAt: string;
    description: string;
    id: string;
    orderId: string;
    type: "SALE";
  }[];

  transactions: {
    id: string;
    amount: number;
    createdAt: string;
    description: string;
    type: string;
    status?: string;
  }[];

  payouts: {
    id: string;
    amount: number;
    createdAt: string;
    description: string;
    status: string;
  }[];
};

export type ConnectPaystackResponse = {
  connected: boolean;
  message: string;
  bankAccount: {
    accountName: string;
    bankName: string;
    accountNumberLast4: string;
  };
};

export const vendorFinanceApi = createApi({
  reducerPath: "vendorFinanceApi",
  baseQuery: fetchBaseQuery({
    fetchFn: sessionFetch,
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;

      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }

      return headers;
    },
  }),

  tagTypes: ["VendorFinance"],

  endpoints: (builder) => ({
    getVendorFinance: builder.query<VendorFinance, string>({
      query: (userId) =>
        `/vendors/${encodeURIComponent(userId)}/finance`,
      providesTags: ["VendorFinance"],
    }),

    connectVendorPaystack: builder.mutation<
      ConnectPaystackResponse,
      string
    >({
      query: (userId) => ({
        url: `/vendors/${encodeURIComponent(userId)}/wallet/paystack/connect`,
        method: "POST",
      }),
      invalidatesTags: ["VendorFinance"],
    }),
  }),
});

export const {
  useGetVendorFinanceQuery,
  useConnectVendorPaystackMutation,
} = vendorFinanceApi;