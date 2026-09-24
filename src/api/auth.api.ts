import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse, OtpResponse, SendPhoneOtpRequest, VerifyPhoneOtpRequest, VerifyPhoneOtpResponse, UpdateProfileRequest, UpdateProfileResponse, Interest, UserInterest } from "../types/auth/auth";

console.log("VITE_API_URL =", import.meta.env.VITE_API_URL);

export const authApi = createApi({
    reducerPath: "authApi",

    baseQuery: fetchBaseQuery({
        baseUrl: import.meta.env.VITE_API_URL,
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
    tagTypes: ["CurrentUser"],

    endpoints: (builder) => ({
        sendPhoneOtp: builder.mutation<OtpResponse, SendPhoneOtpRequest>({
            query: (body) => ({
                url: "/auth/phone/send-otp",
                method: "POST",
                body,
            }),
        }),
        verifyPhoneOtp: builder.mutation<VerifyPhoneOtpResponse, VerifyPhoneOtpRequest>({
            query: (body) => ({
                url: "/auth/phone/verify-otp",
                method: "POST",
                body,
            }),
        }),
        sendEmailOtp: builder.mutation<{ message: string; }, { email: string; }>({
            query: (body) => ({
                url: "/auth/email/send-otp",
                method: "POST", body,
            }),
        }),

        verifyEmailOtp: builder.mutation<{ message: string; verified: boolean; }, { email: string; code: string; }>({
            query: (body) => ({
                url: "/auth/email/verify-otp",
                method: "POST",
                body,
            }),
        }),
        register: builder.mutation<RegisterResponse, RegisterRequest>({
            query: (body) => ({
                url: "/auth/register",
                method: "POST",
                body,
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

        updateProfile: builder.mutation<UpdateProfileResponse, UpdateProfileRequest>({
            query: (body) => ({
                url: "/auth/me/profile",
                method: "PATCH",
                body,
            }),
        }),
        requestEmailChange: builder.mutation<{ message: string }, { userId: string, email: string }>({
            query: ({ userId, email }) => ({
                url: `/auth/users/${userId}/email/request-change`,
                method: "POST",
                body: { email },
            }),
        }),
        confirmEmailChange: builder.mutation<any, { userId: string; email: string; code: string }>({
            query: ({ userId, email, code }) => ({
                url: `/auth/users/${userId}/email/confirm-change`,
                method: "POST",
                body: { email, code },
            }),
        }),
        getInterests: builder.query<Interest[], void>({
            query: () => "/interests",
        }),
        getMyInterests: builder.query<UserInterest[], void>({
            query: () => "/interests/me",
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
        requestPasswordReset: builder.mutation<{ message: string }, { email: string }>({
            query: ({ email }) => ({
                url: "/auth/password-reset/request",
                method: "POST",
                body: { email },
            }),
        }),

        verifyPasswordReset: builder.mutation<{ verified: boolean }, { email: string; code: string }>({
            query: ({ email, code }) => ({
                url: "/auth/password-reset/verify",
                method: "POST",
                body: {
                    email,
                    code,
                },
            }),
        }),

        updatePasswordReset: builder.mutation<{ message: string }, { email: string; code: string; password: string; }>({
            query: ({ email, code, password }) => ({
                url: "/auth/password-reset/update",
                method: "POST",
                body: {
                    email,
                    code,
                    password,
                },
            }),
        }),
    }),
});

export const { useSendPhoneOtpMutation, useVerifyPhoneOtpMutation, useSendEmailOtpMutation, useVerifyEmailOtpMutation, useRegisterMutation, useLoginMutation, useGetCurrentUserQuery, useUpdateProfileMutation, useRequestEmailChangeMutation, useConfirmEmailChangeMutation, useLazyGetInterestsQuery, useLazyGetMyInterestsQuery, useUploadAvatarMutation,useRequestPasswordResetMutation,useVerifyPasswordResetMutation,useUpdatePasswordResetMutation } = authApi;
