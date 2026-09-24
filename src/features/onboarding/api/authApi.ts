import { baseApi } from "../../../core/api/baseApi";

type SendPhoneOtpResponse = { message: string; expiresIn: number };
type SendEmailOtpResponse = { message: string; expiresIn: number };
type VerifyEmailOtpResponse = { verified: boolean };
type VerifyPhoneOtpResponse = {
  accessToken: string | null;
  message: string;
  user: { id: string } | null;
  verified: boolean;
};
type RegistrationType = "BUYER" | "SELLER" | "BUSINESS";
type RegisterResponse = {
  accessToken: string;
  message: string;
  user: { id: string; registrationType: RegistrationType };
};

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    sendPhoneOtp: build.mutation<SendPhoneOtpResponse, { phone: string }>({
      query: (body) => ({ url: "/auth/phone/send-otp", method: "POST", body }),
    }),
    sendEmailOtp: build.mutation<SendEmailOtpResponse, { email: string }>({
      query: (body) => ({ url: "/auth/email/send-otp", method: "POST", body }),
    }),
    verifyEmailOtp: build.mutation<
      VerifyEmailOtpResponse,
      { email: string; code: string }
    >({
      query: (body) => ({
        url: "/auth/email/verify-otp",
        method: "POST",
        body,
      }),
    }),
    verifyPhoneOtp: build.mutation<
      VerifyPhoneOtpResponse,
      { phone: string; code: string }
    >({
      query: (body) => ({
        url: "/auth/phone/verify-otp",
        method: "POST",
        body,
      }),
      transformResponse: (response: VerifyPhoneOtpResponse) => {
        if (response.accessToken)
          localStorage.setItem(
            "whazzonline_access_token",
            response.accessToken,
          );
        return response;
      },
    }),
    registerPhoneAccount: build.mutation<
      RegisterResponse,
      { phone: string; registrationType: RegistrationType }
    >({
      query: (body) => ({ url: "/auth/register", method: "POST", body }),
      transformResponse: (response: RegisterResponse) => {
        localStorage.setItem("whazzonline_access_token", response.accessToken);
        return response;
      },
    }),
    registerEmailAccount: build.mutation<
      RegisterResponse,
      { email: string; password: string; registrationType: "BUYER" }
    >({
      query: (body) => ({ url: "/auth/register", method: "POST", body }),
      transformResponse: (response: RegisterResponse) => {
        localStorage.setItem("whazzonline_access_token", response.accessToken);
        return response;
      },
    }),
    loginWithEmail: build.mutation<
      RegisterResponse,
      { email: string; password: string }
    >({
      query: (body) => ({ url: "/auth/login", method: "POST", body }),
      transformResponse: (response: RegisterResponse) => {
        localStorage.setItem("whazzonline_access_token", response.accessToken);
        return response;
      },
    }),
  }),
});

export const {
  useLoginWithEmailMutation,
  useRegisterEmailAccountMutation,
  useRegisterPhoneAccountMutation,
  useSendEmailOtpMutation,
  useSendPhoneOtpMutation,
  useVerifyEmailOtpMutation,
  useVerifyPhoneOtpMutation,
} = authApi;
