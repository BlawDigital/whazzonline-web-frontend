import type { RegisterRequest } from "../../types/auth/auth";
export function referralRegistration(
  body: RegisterRequest,
  code: string | null,
) {
  const valid = code && /^[a-zA-Z0-9_-]{8,64}$/.test(code);
  return {
    ...body,
    ...(body.registrationType !== "BUYER" && valid
      ? { referralCode: code }
      : {}),
  };
}
export function readInvitation() {
  try {
    return sessionStorage.getItem("whazz-referral-code");
  } catch {
    return null;
  }
}
export function clearInvitation() {
  try {
    sessionStorage.removeItem("whazz-referral-code");
  } catch {
    /* Registration still succeeds when storage is disabled. */
  }
}
