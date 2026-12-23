import type { RegisterRequest } from "../../types/auth/auth";

const KEY = "whazz-referral-code";
const VALID_CODE = /^[a-zA-Z0-9_-]{8,64}$/;

export function isValidReferralCode(code: string | null | undefined) {
  return !!code && VALID_CODE.test(code);
}

export function referralSignupPath(code: string, role: "buyer" | "seller") {
  return `/auth/register?${new URLSearchParams({ role, ref: code })}`;
}

export function referralRegistration(
  body: RegisterRequest,
  code: string | null,
) {
  return {
    ...body,
    ...(isValidReferralCode(code) ? { referralCode: code } : {}),
  };
}

/**
 * The code is kept in localStorage as well as sessionStorage so it survives
 * the full-page redirects of OAuth sign-in and a new tab opened mid-signup.
 */
export function storeInvitation(code: string) {
  if (!isValidReferralCode(code)) return;
  for (const area of ["localStorage", "sessionStorage"] as const) {
    try {
      window[area].setItem(KEY, code);
    } catch {
      /* Registration still works when storage is disabled. */
    }
  }
}
export function readInvitation() {
  for (const area of ["sessionStorage", "localStorage"] as const) {
    try {
      const value = window[area].getItem(KEY);
      if (isValidReferralCode(value)) return value;
    } catch {
      /* Try the next storage area. */
    }
  }
  return null;
}
export function clearInvitation() {
  for (const area of ["localStorage", "sessionStorage"] as const) {
    try {
      window[area].removeItem(KEY);
    } catch {
      /* Nothing to clear. */
    }
  }
}
