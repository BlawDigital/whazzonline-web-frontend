export interface SendPhoneOtpRequest {
  phone: string;
}

export interface VerifyPhoneOtpRequest {
  phone: string;
  code: string;
}

export interface OtpResponse {
  message: string;
}

export interface VerifyPhoneOtpResponse extends OtpResponse {
  accessToken: string | null;
  user: AuthUser | null;
  verified: boolean;
}

export interface RegisterRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  password?: string;
  registrationType: "BUYER" | "SELLER" | "BUSINESS";
}

export interface AuthUser {
  buyerOnboardingStep?: number | null;
  avatarUrl?: string | null;
  state?: string | null;
  city?: string | null;
  emailVerified?: boolean;
  merchantStoreName?: string | null;
  vendorSetupCompleted?: boolean;
  id: string;
  createdAt: string;
  updatedAt: string;

  firstName: string | null;
  lastName: string | null;

  email: string | null;
  phone: string | null;

  authProvider: "PHONE" | "EMAIL" | "GOOGLE" | "APPLE" | "FACEBOOK" | null;

  registrationType: "BUYER" | "SELLER" | "BUSINESS" | null;

  role: "CUSTOMER" | "VENDOR" | "BUSINESS" | "ADMIN";

  isVerified: boolean;
  isActive: boolean;
}

export interface RegisterResponse {
  message: string;
  accessToken: string;
  user: AuthUser;
}

export type LoginRequest =
  | {
      email: string;
      phone?: never;
      password: string;
    }
  | {
      phone: string;
      email?: never;
      password: string;
    };

export interface LoginResponse {
  message: string;
  accessToken: string;
  user: AuthUser;
}

export interface UpdateProfileRequest {
  buyerOnboardingStep?: number;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  state?: string;
  city?: string;
  interests?: string[];
}

export interface UpdateProfileResponse {
  message: string;
  user: AuthUser;
}

export interface Interest {
  id: string;
  name: string;
  slug: string;
}
export interface UserInterest extends Interest {
  isSelected: boolean;
}
