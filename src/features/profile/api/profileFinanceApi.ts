import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "../../../store/store";

export type WalletSummary = {
  accountName: string;
  accountNumber: string;
  availableBalance: number;
  bankName: string;
  mainBalance: number;
  referralBonus: number;
};

export type WalletTransaction = {
  id: string;
  type: string;
  amount: number;
  description: string;
  status: "COMPLETED" | "PENDING" | "FAILED";
  createdAt: string;
};

export type Referral = {
  id: string;
  refereeName: string;
  rewardAmount: number;
  status: "COMPLETED" | "PENDING";
  createdAt: string;
  completedAt: string | null;
  progress: {
    id: string;
    label: string;
    state: string;
    timestamp: string | null;
    description: string | null;
  }[];
};

export type ReferralOverview = {
  referralLink: string;
  summary: {
    pending: number;
    successful: number;
    total: number;
    totalRewards: number;
  };
  walletReferralBonus: number;
  referrals: Referral[];
};

export const profileFinanceApi = createApi({
  reducerPath: "profileFinanceApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set("authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  endpoints: (builder) => ({
    getWallet: builder.query<WalletSummary, string>({
      query: (userId) => `/users/${encodeURIComponent(userId)}/wallet`,
    }),
    getWalletTransactions: builder.query<WalletTransaction[], string>({
      query: (userId) =>
        `/users/${encodeURIComponent(userId)}/wallet/transactions`,
    }),
    getReferrals: builder.query<ReferralOverview, string>({
      query: (userId) => `/users/${encodeURIComponent(userId)}/referrals`,
    }),
    getReferralDetail: builder.query<
      Referral,
      { userId: string; referralId: string }
    >({
      query: ({ userId, referralId }) =>
        `/users/${encodeURIComponent(userId)}/referrals/details/${encodeURIComponent(referralId)}`,
    }),
    getReferralRewards: builder.query<WalletTransaction[], string>({
      query: (userId) =>
        `/users/${encodeURIComponent(userId)}/referrals/rewards`,
    }),
  }),
});

export const {
  useGetWalletQuery,
  useGetWalletTransactionsQuery,
  useGetReferralsQuery,
  useGetReferralDetailQuery,
  useGetReferralRewardsQuery,
} = profileFinanceApi;
