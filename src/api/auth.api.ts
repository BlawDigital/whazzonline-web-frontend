import { API_BASE_URL } from "../core/api/config";
import type { PasswordResetContact } from "../features/onboarding/passwordReset";
import {
  referralRegistration,
  readInvitation,
  clearInvitation,
} from "../features/referrals/referralInvitation";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { sessionFetch } from "../core/api/sessionFetch";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  OtpResponse,
  SendPhoneOtpRequest,
  VerifyPhoneOtpRequest,
  VerifyPhoneOtpResponse,
  UpdateProfileRequest,
  UpdateProfileResponse,
  Interest,
  UserInterest,
} from "../types/auth/auth";

export interface ProductLikeListResponse {
  productIds: string[];
}

export interface ProductLikeMutationResponse {
  liked: boolean;
  likeCount: number;
}

export interface ProductComment {
  parentId?: string | null;
  _count?: { likes: number; replies: number };
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
  };
}

export interface ProductReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  mediaUrl?: string | null;
  mediaType?: string | null;
  user: {
    firstName: string | null;
    lastName?: string | null;
    avatarUrl: string | null;
  };
  helpfulCount: number;
  notHelpfulCount: number;
}

export interface ProductReviewsResponse {
  items: ProductReview[];
  average: number;
  total: number;
  filteredTotal: number;
  distribution: Record<string, number>;
  hasMore: boolean;
}

export interface ProductReviewViewer {
  isOwner: boolean;
  canReview: boolean;
  ownReviewId: string | null;
  reportedReviewIds: string[];
  votes: Record<string, boolean>;
}

export const authApi = createApi({
  reducerPath: "authApi",

  baseQuery: fetchBaseQuery({
    fetchFn: sessionFetch,
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const state = getState() as {
        auth?: {
          accessToken: string | null;
        };
      };

      const token = state.auth?.accessToken;

      if (token) {
        headers.set("authorization", `Bearer ${token}`);
      }

      return headers;
    },
  }),

  tagTypes: [
    "CurrentUser",
    "MyInterests",
    "ProductLikes",
    "ProductComments",
    "ProductReviews",
  ],
  endpoints: (builder) => ({
    sendPhoneOtp: builder.mutation<OtpResponse, SendPhoneOtpRequest>({
      query: (body) => ({
        url: "/auth/phone/send-otp",
        method: "POST",
        body,
      }),
    }),
    verifyPhoneOtp: builder.mutation<
      VerifyPhoneOtpResponse,
      VerifyPhoneOtpRequest
    >({
      query: (body) => ({
        url: "/auth/phone/verify-otp",
        method: "POST",
        body,
      }),
    }),
    sendEmailOtp: builder.mutation<{ message: string; expiresIn: number }, { email: string }>({
      query: (body) => ({
        url: "/auth/email/send-otp",
        method: "POST",
        body,
      }),
    }),

    verifyEmailOtp: builder.mutation<
      { message: string; verified: boolean },
      { email: string; code: string }
    >({
      query: (body) => ({
        url: "/auth/email/verify-otp",
        method: "POST",
        body,
      }),
    }),
    register: builder.mutation<RegisterResponse, RegisterRequest>({
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          clearInvitation();
        } catch {
          /* Keeping invitation for a registration retry here. */
        }
      },
      query: (body) => ({
        url: "/auth/register",
        method: "POST",
        body: referralRegistration(body, readInvitation()),
      }),
    }),

    login: builder.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({
        url: "/auth/login",
        method: "POST",
        body,
      }),
    }),
    getCurrentUser: builder.query<any, void>({
      query: () => ({
        url: "/auth/me",
        method: "GET",
      }),
      providesTags: ["CurrentUser"],
    }),

    updateProfile: builder.mutation<
      UpdateProfileResponse,
      UpdateProfileRequest
    >({
      query: (body) => ({
        url: "/auth/me/profile",
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["CurrentUser", "MyInterests"],
    }),
    updateUserDetails: builder.mutation<
      any,
      { userId: string; address: string }
    >({
      query: ({ userId, address }) => ({
        url: `/users/${userId}`,
        method: "PATCH",
        body: { address },
      }),
      invalidatesTags: ["CurrentUser"],
    }),
    requestEmailChange: builder.mutation<
      { message: string },
      { userId: string; email: string }
    >({
      query: ({ userId, email }) => ({
        url: `/auth/users/${userId}/email/request-change`,
        method: "POST",
        body: { email },
      }),
    }),
    confirmEmailChange: builder.mutation<
      any,
      { userId: string; email: string; code: string }
    >({
      query: ({ userId, email, code }) => ({
        url: `/auth/users/${userId}/email/confirm-change`,
        method: "POST",
        body: { email, code },
      }),
      invalidatesTags: ["CurrentUser"],
    }),
    requestPhoneChange: builder.mutation<
      { message: string },
      { userId: string; phone: string }
    >({
      query: ({ userId, phone }) => ({
        url: `/auth/users/${userId}/phone/request-change`,
        method: "POST",
        body: { phone },
      }),
    }),
    confirmPhoneChange: builder.mutation<
      any,
      { userId: string; phone: string; code: string }
    >({
      query: ({ userId, phone, code }) => ({
        url: `/auth/users/${userId}/phone/confirm-change`,
        method: "POST",
        body: { phone, code },
      }),
      invalidatesTags: ["CurrentUser"],
    }),
    getInterests: builder.query<Interest[], void>({
      query: () => "/interests",
    }),
    getMyInterests: builder.query<UserInterest[], void>({
      query: () => "/interests/me",
      providesTags: ["MyInterests"],
    }),
    uploadAvatar: builder.mutation<any, { userId: string; avatar: File }>({
      query: ({ userId, avatar }) => {
        const formData = new FormData();
        formData.append("avatar", avatar);
        return {
          url: `/users/${userId}/avatar`,
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: ["CurrentUser"],
    }),
    requestPasswordReset: builder.mutation<
      { message: string; expiresIn?: number },
      PasswordResetContact
    >({
      query: (body) => ({
        url: "/auth/password-reset/request",
        method: "POST",
        body,
      }),
    }),
    verifyPasswordReset: builder.mutation<
      { verified: boolean },
      PasswordResetContact & { code: string }
    >({
      query: (body) => ({
        url: "/auth/password-reset/verify",
        method: "POST",
        body,
      }),
    }),
    updatePasswordReset: builder.mutation<
      { message: string },
      PasswordResetContact & { code: string; password: string }
    >({
      query: (body) => ({
        url: "/auth/password-reset/update",
        method: "POST",
        body,
      }),
    }),
    getMyProductLikes: builder.query<ProductLikeListResponse, void>({
      query: () => ({
        url: "/products/me/likes",
        method: "GET",
      }),
      providesTags: [{ type: "ProductLikes", id: "LIST" }],
    }),

    likeProduct: builder.mutation<ProductLikeMutationResponse, string>({
      query: (productId) => ({
        url: `/products/${encodeURIComponent(productId)}/like`,
        method: "POST",
      }),
      invalidatesTags: [{ type: "ProductLikes", id: "LIST" }],
    }),

    unlikeProduct: builder.mutation<ProductLikeMutationResponse, string>({
      query: (productId) => ({
        url: `/products/${encodeURIComponent(productId)}/like`,
        method: "DELETE",
      }),
      invalidatesTags: [{ type: "ProductLikes", id: "LIST" }],
    }),

    commentThread: builder.infiniteQuery<
      ProductComment[],
      { productId: string; parentId?: string },
      string
    >({
      infiniteQueryOptions: {
        initialPageParam: "",
        getNextPageParam: (lastPage) =>
          lastPage.length === 50 ? lastPage[lastPage.length - 1].id : undefined,
      },
      query: ({ queryArg: { productId, parentId }, pageParam }) => ({
        url: `/products/${encodeURIComponent(productId)}/comments${parentId ? `/${encodeURIComponent(parentId)}/replies` : ""}`,
        params: pageParam ? { cursor: pageParam } : undefined,
      }),
      providesTags: (_result, _error, { productId }) => [
        { type: "ProductComments", id: productId },
      ],
    }),
    likedComments: builder.query<string[], string>({
      query: (productId) =>
        `/products/${encodeURIComponent(productId)}/comments/liked`,
      providesTags: (_result, _error, productId) => [
        { type: "ProductComments", id: productId },
      ],
    }),
    setCommentLike: builder.mutation<
      { liked: boolean },
      { productId: string; commentId: string; liked: boolean }
    >({
      query: ({ productId, commentId, liked }) => ({
        url: `/products/${encodeURIComponent(productId)}/comments/${encodeURIComponent(commentId)}/like`,
        method: liked ? "POST" : "DELETE",
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "ProductComments", id: productId },
      ],
    }),
    deleteComment: builder.mutation<
      { deleted: boolean },
      { productId: string; commentId: string }
    >({
      query: ({ productId, commentId }) => ({
        url: `/products/${encodeURIComponent(productId)}/comments/${encodeURIComponent(commentId)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "ProductComments", id: productId },
      ],
    }),

    getProductComments: builder.query<ProductComment[], string>({
      query: (productId) => ({
        url: `/products/${encodeURIComponent(productId)}/comments`,
        method: "GET",
      }),
      providesTags: (_result, _error, productId) => [
        { type: "ProductComments", id: productId },
      ],
    }),

    getProductReviews: builder.query<
      ProductReviewsResponse,
      { productId: string; limit?: number }
    >({
      query: ({ productId, limit = 10 }) => ({
        url: `/merchants/products/${encodeURIComponent(productId)}/reviews`,
        params: { limit },
      }),
      providesTags: (_r, _e, { productId }) => [
        { type: "ProductReviews", id: productId },
      ],
    }),
    getProductReviewViewer: builder.query<ProductReviewViewer, string>({
      query: (productId) =>
        `/merchants/products/${encodeURIComponent(productId)}/reviews/viewer`,
      providesTags: (_r, _e, productId) => [
        { type: "ProductReviews", id: productId },
      ],
    }),
    createProductReview: builder.mutation<
      { id: string },
      { productId: string; rating: number; comment?: string }
    >({
      query: ({ productId, ...body }) => ({
        url: `/merchants/products/${encodeURIComponent(productId)}/reviews`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_r, _e, { productId }) => [
        { type: "ProductReviews", id: productId },
      ],
    }),
    reportProductReview: builder.mutation<
      { reported: boolean },
      { productId: string; reviewId: string; reason?: string }
    >({
      query: ({ productId, reviewId, reason }) => ({
        url: `/merchants/products/${encodeURIComponent(productId)}/reviews/${encodeURIComponent(reviewId)}/report`,
        method: "POST",
        body: reason ? { reason } : {},
      }),
      invalidatesTags: (_r, _e, { productId }) => [
        { type: "ProductReviews", id: productId },
      ],
    }),

    createProductComment: builder.mutation<
      ProductComment,
      { productId: string; content: string; parentId?: string }
    >({
      query: ({ productId, content, parentId }) => ({
        url: `/products/${encodeURIComponent(productId)}/comments`,
        method: "POST",
        body: { content, ...(parentId ? { parentId } : {}) },
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "ProductComments", id: productId },
      ],
    }),
  }),
});

export const {
  useGetProductReviewsQuery,
  useGetProductReviewViewerQuery,
  useCreateProductReviewMutation,
  useReportProductReviewMutation,
  useSendPhoneOtpMutation,
  useVerifyPhoneOtpMutation,
  useSendEmailOtpMutation,
  useVerifyEmailOtpMutation,
  useRegisterMutation,
  useLoginMutation,
  useGetCurrentUserQuery,
  useUpdateProfileMutation,
  useUpdateUserDetailsMutation,
  useRequestEmailChangeMutation,
  useConfirmEmailChangeMutation,
  useRequestPhoneChangeMutation,
  useConfirmPhoneChangeMutation,
  useLazyGetInterestsQuery,
  useLazyGetMyInterestsQuery,
  useUploadAvatarMutation,
  useRequestPasswordResetMutation,
  useVerifyPasswordResetMutation,
  useUpdatePasswordResetMutation,

  useGetMyProductLikesQuery,
  useLikeProductMutation,
  useUnlikeProductMutation,
  useCommentThreadInfiniteQuery,
  useLikedCommentsQuery,
  useSetCommentLikeMutation,
  useDeleteCommentMutation,
  useGetProductCommentsQuery,
  useCreateProductCommentMutation,
} = authApi;
