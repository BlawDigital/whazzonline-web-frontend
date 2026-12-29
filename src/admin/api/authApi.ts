import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { RootState } from '../store/store';
import { ADMIN_API_URL } from './apiConfig';

export interface AdminUser {
  id: string;
  role: string;
  firstName?: string | null;
  email?: string | null;
}

interface LoginResponse {
  accessToken: string;
  user: AdminUser;
  requiresTwoFactor?: false;
}

interface AdminLoginChallenge {
  requiresTwoFactor: true;
  challengeId: string;
  email: string;
  message: string;
}

interface LoginSessionResponse {
  accessToken: string;
  user: AdminUser;
  message: string;
}

interface PasswordResetRequestResponse {
  challengeId: string;
  message: string;
}

interface AdminMessageResponse {
  message: string;
}

interface PasswordResetVerifyResponse {
  verified: boolean;
}

interface PasswordResetInput {
  challengeId: string;
  code: string;
}

export interface AdminInvitationAcceptance {
  email: string;
  token: string;
  password: string;
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: ADMIN_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.accessToken;
      if (token) headers.set('authorization', `Bearer ${token}`);
      return headers;
    },
  }),
  endpoints: (builder) => ({
    login: builder.mutation<
      LoginResponse | AdminLoginChallenge,
      { email: string; password: string }
    >({
      query: (body) => ({
        url: '/admin/auth/login',
        method: 'POST',
        body,
      }),
    }),
    getCurrentUser: builder.query<AdminUser, void>({
      query: () => '/admin/auth/me',
    }),
    verifyAdminLogin: builder.mutation<
      LoginSessionResponse,
      { challengeId: string; code: string }
    >({
      query: (body) => ({
        url: '/admin/auth/admin-login/verify',
        method: 'POST',
        body,
      }),
    }),
    resendAdminLoginCode: builder.mutation<
      { message: string },
      { challengeId: string }
    >({
      query: (body) => ({
        url: '/admin/auth/admin-login/resend',
        method: 'POST',
        body,
      }),
    }),
    logoutAdminSession: builder.mutation<{ loggedOut: boolean }, void>({
      query: () => ({ url: '/admin/auth/admin-session/logout', method: 'POST' }),
    }),
    acceptAdminInvitation: builder.mutation<
      { message: string },
      AdminInvitationAcceptance
    >({
      query: (body) => ({
        url: '/admin/auth/admin-invitation/accept',
        method: 'POST',
        body,
      }),
    }),
    requestPasswordReset: builder.mutation<
      PasswordResetRequestResponse,
      { email: string }
    >({
      query: (body) => ({
        url: '/admin/auth/password-reset/request',
        method: 'POST',
        body,
      }),
    }),
    resendPasswordResetCode: builder.mutation<
      { message: string },
      { challengeId: string }
    >({
      query: (body) => ({
        url: '/admin/auth/password-reset/resend',
        method: 'POST',
        body,
      }),
    }),
    verifyPasswordReset: builder.mutation<
      PasswordResetVerifyResponse,
      PasswordResetInput
    >({
      query: (body) => ({
        url: '/admin/auth/password-reset/verify',
        method: 'POST',
        body,
      }),
    }),
    resetPassword: builder.mutation<
      AdminMessageResponse,
      PasswordResetInput & { password: string }
    >({
      query: (body) => ({
        url: '/admin/auth/password-reset/update',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useGetCurrentUserQuery,
  useVerifyAdminLoginMutation,
  useResendAdminLoginCodeMutation,
  useLogoutAdminSessionMutation,
  useAcceptAdminInvitationMutation,
  useRequestPasswordResetMutation,
  useResendPasswordResetCodeMutation,
  useVerifyPasswordResetMutation,
  useResetPasswordMutation,
} = authApi;
