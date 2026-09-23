import { baseApi } from "../../../core/api/baseApi";

type SendPhoneOtpResponse = { message: string; expiresIn: number };
type VerifyPhoneOtpResponse = {
  accessToken: string | null;
  message: string;
  verified: boolean;
};

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    sendPhoneOtp: build.mutation<SendPhoneOtpResponse, { phone: string }>({
      query: (body) => ({ url: "/auth/phone/send-otp", method: "POST", body }),
    }),
    verifyPhoneOtp: build.mutation<
      VerifyPhoneOtpResponse,
      { phone: string; code: string }
    >({
      query: (body) => ({ url: "/auth/phone/verify-otp", method: "POST", body }),
      transformResponse: (response: VerifyPhoneOtpResponse) => {
        if (response.accessToken) {
          localStorage.setItem("whazzonline_access_token", response.accessToken);
        }
        return response;
      },
    }),
  }),
});

export const { useSendPhoneOtpMutation, useVerifyPhoneOtpMutation } = authApi;
