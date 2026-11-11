import { apiFetch } from "./apiFetch";

export const SESSION_EXPIRED_EVENT = "whazzonline:session-expired";
export function tokenExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    ) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}
export async function sessionFetch(
  input: RequestInfo | URL,
  init?: RequestInit,
) {
  const response = await apiFetch(input, init);
  const request = input instanceof Request ? input : undefined;
  const authorization = new Headers(init?.headers ?? request?.headers).get(
    "Authorization",
  );
  const path = String(request?.url ?? input);
  if (
    response.status === 401 &&
    authorization?.startsWith("Bearer ") &&
    !/\/auth\/(?:login|register|password|otp|reset|google|apple|facebook)/.test(
      path,
    )
  ) {
    window.dispatchEvent(
      new CustomEvent(SESSION_EXPIRED_EVENT, {
        detail: authorization.slice(7),
      }),
    );
  }
  return response;
}
