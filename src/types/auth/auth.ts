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

export interface RegisterRequest {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
    registrationType: "BUYER" | "SELLER" | "BUSINESS";
}

export interface AuthUser {
    id: string;
    createdAt: string;
    updatedAt: string;

    firstName: string | null;
    lastName: string | null;

    email: string | null;
    phone: string | null;

    authProvider: "PHONE" | "GOOGLE" | "APPLE" | "FACEBOOK" | null;

    registrationType:
    | "BUYER"
    | "SELLER"
    | "BUSINESS"
    | null;

    role:
    | "CUSTOMER"
    | "VENDOR"
    | "BUSINESS"
    | "ADMIN";

    isVerified: boolean;
    isActive: boolean;
}

export interface RegisterResponse {
    message: string;
    user: AuthUser;
}

export interface LoginRequest {
    email: string;
    password: string;
}


export interface LoginResponse {
    message: string;
    accessToken: string;
    user: AuthUser;
}


export interface UpdateProfileRequest {
    firstName?: string;
    lastName?: string;
    dateOfBirth?: string;
    state?: string;
    city?: string;
    interests?: string[];
}

export interface UpdateProfileResponse {
    message: string;
    user: any;
}

export interface Interest {
    id: string;
    name: string;
    slug: string;
}
export interface UserInterest extends Interest{
    isSelected: boolean;
} 