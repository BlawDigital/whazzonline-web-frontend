import { API_BASE_URL } from "../../../core/api/config";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { sessionFetch } from "../../../core/api/sessionFetch";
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
  referralReward?: { referralId: string } | null;
};
export type ReferralStatus =
  "PENDING" | "QUALIFIED" | "REWARDED" | "COMPLETED" | "INELIGIBLE" | "VOIDED";
export type Referral = {
  id: string;
  kind?: "BUYER" | "MERCHANT";
  statusLabel?: string;
  failureReason?: string | null;
  qualifiedAt?: string | null;
  payoutStatus?: string | null;
  refereeName: string;
  rewardAmount: number;
  status: ReferralStatus;
  createdAt: string;
  completedAt: string | null;
  paidPayments: number;
  nextRewardPayment: number;
  legacy: boolean;
  vendor: {
    id: string | null;
    name: string;
    avatarUrl: string | null;
    phone: string | null;
  };
  progress: {
    id: string;
    label: string;
    state: string;
    timestamp: string | null;
    description: string | null;
  }[];
};
export type FlaggedReferral = {
  id: string;
  createdAt: string;
  flaggedAt: string | null;
  flagReason: string | null;
  refereeName: string;
  status: ReferralStatus;
  referrer: {
    id: string;
    firstName: string | null;
    email: string | null;
    phone: string | null;
  };
  referee: {
    id: string;
    firstName: string | null;
    email: string | null;
    phone: string | null;
  } | null;
};
export type ReferralOverview = {
  referralCode?: string | null;
  referralLink: string;
  eligible: boolean;
  summary: {
    pending: number;
    successful: number;
    qualified?: number;
    ineligible?: number;
    total: number;
    totalRewards: number;
    thisWeek: number;
    lastReferralAt: string | null;
  };
  walletReferralBonus: number;
  availableBalance: number;
  referrals: Referral[];
};
export type ReferralRules = {
  eligibility: string;
  steps: { title: string; text: string }[];
  terms: string;
};
export type ReferralPage<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};
type ListQuery = {
  userId: string;
  page: number;
  q: string;
  status?: ReferralStatus;
};
export type Subscription = {
  canPay: boolean;
  name: string;
  amount: number;
  currency: string;
  trialEndsAt: string;
  trialActive?: boolean;
  paidPayments: number;
  nextPeriod: number;
  dueAt: string;
  email?: string | null;
  payments?: {
    id: string;
    period: number;
    amount: number;
    paidAt: string;
    reference: string;
  }[];
};
const base = (userId: string) =>
  `/users/${encodeURIComponent(userId)}/referrals`;
export const profileFinanceApi = createApi({
  reducerPath: "profileFinanceApi",
  baseQuery: fetchBaseQuery({
    fetchFn: sessionFetch,
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set("authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Referrals", "Wallet", "Subscription", "AdminReferralReview"],
  endpoints: (builder) => ({
    getWallet: builder.query<WalletSummary, string>({
      query: (id) => `/users/${encodeURIComponent(id)}/wallet`,
      providesTags: ["Wallet"],
    }),
    getWalletTransactions: builder.query<WalletTransaction[], string>({
      query: (id) => `/users/${encodeURIComponent(id)}/wallet/transactions`,
      providesTags: ["Wallet"],
    }),
    getReferrals: builder.query<ReferralOverview, string>({
      query: (id) => ({ url: base(id), params: { compact: "true" } }),
      providesTags: ["Referrals"],
    }),
    getReferralDetail: builder.query<
      Referral,
      { userId: string; referralId: string }
    >({
      query: ({ userId, referralId }) =>
        `${base(userId)}/details/${encodeURIComponent(referralId)}`,
      providesTags: ["Referrals"],
    }),
    getReferralRewards: builder.query<WalletTransaction[], string>({
      query: (id) => `${base(id)}/rewards`,
      providesTags: ["Referrals"],
    }),
    getReferralStatus: builder.query<ReferralPage<Referral>, ListQuery>({
      query: ({ userId, ...params }) => ({
        url: `${base(userId)}/status`,
        params,
      }),
      providesTags: ["Referrals"],
    }),
    getReferralHistory: builder.query<
      ReferralPage<WalletTransaction>,
      ListQuery
    >({
      query: ({ userId, ...params }) => ({
        url: `${base(userId)}/reward-history`,
        params,
      }),
      providesTags: ["Referrals"],
    }),
    getReferralRules: builder.query<ReferralRules, string>({
      query: (id) => `${base(id)}/rules`,
    }),
    getFlaggedReferrals: builder.query<FlaggedReferral[], void>({
      query: () => "/referrals/admin/flagged",
      providesTags: ["AdminReferralReview"],
    }),
    reviewFlaggedReferral: builder.mutation<
      { status: "APPROVED" | "REJECTED"; qualification: unknown },
      { referralId: string; decision: "approve" | "reject"; reason?: string }
    >({
      query: ({ referralId, ...body }) => ({
        url: `/referrals/admin/${encodeURIComponent(referralId)}/review`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["AdminReferralReview", "Referrals", "Wallet"],
    }),
    resolveReferral: builder.query<{ code: string; name: string }, string>({
      query: (code) => `/referrals/invitations/${encodeURIComponent(code)}`,
    }),
    getSubscription: builder.query<Subscription, void>({
      query: () => "/merchant-subscription",
      providesTags: ["Subscription"],
    }),
    subscriptionCheckout: builder.mutation<
      { url: string; reference: string },
      void
    >({
      query: () => ({ url: "/merchant-subscription/checkout", method: "POST" }),
    }),
    verifySubscription: builder.mutation<{ paid: boolean }, string>({
      query: (reference) => ({
        url: `/merchant-subscription/verify/${encodeURIComponent(reference)}`,
        method: "POST",
      }),
      invalidatesTags: ["Referrals", "Wallet", "Subscription"],
    }),
  }),
});
export const {
  useGetWalletQuery,
  useGetWalletTransactionsQuery,
  useGetReferralsQuery,
  useGetReferralDetailQuery,
  useGetReferralRewardsQuery,
  useGetReferralStatusQuery,
  useGetReferralHistoryQuery,
  useGetReferralRulesQuery,
  useGetFlaggedReferralsQuery,
  useReviewFlaggedReferralMutation,
  useResolveReferralQuery,
  useGetSubscriptionQuery,
  useSubscriptionCheckoutMutation,
  useVerifySubscriptionMutation,
} = profileFinanceApi;
