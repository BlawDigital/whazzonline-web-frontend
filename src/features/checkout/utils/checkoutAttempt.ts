// Persisting the exact request through a lost response or page reload, so retrying does not reserve stock twice.
export type CheckoutAttempt = {
  signature: string;
  key: string;
  token: string;
  selection?: { cartItemId: string; quantity: number }[];
};
let memoryAttempt: CheckoutAttempt | undefined;
export function saveCheckoutAttempt(attempt: CheckoutAttempt) {
  memoryAttempt = attempt;
  try {
    sessionStorage.setItem("pending-goods-checkout", JSON.stringify(attempt));
  } catch {
    /* In-memory retry remains available. */
  }
}
export function getCheckoutAttempt(signature: string): CheckoutAttempt {
  let existing = memoryAttempt;
  try {
    existing =
      JSON.parse(sessionStorage.getItem("pending-goods-checkout") ?? "null") ??
      existing;
  } catch {
    /* Storage can be unavailable. */
  }
  if (
    existing?.signature === signature &&
    /^[a-f0-9-]{36}$/.test(existing.key) &&
    /^[a-f0-9]{64}$/.test(existing.token)
  )
    return existing;
  const attempt = {
    signature,
    key: crypto.randomUUID(),
    token: Array.from(crypto.getRandomValues(new Uint8Array(32)), (n) =>
      n.toString(16).padStart(2, "0"),
    ).join(""),
  };
  saveCheckoutAttempt(attempt);
  return attempt;
}
export function clearCheckoutAttempt() {
  memoryAttempt = undefined;
  try {
    sessionStorage.removeItem("pending-goods-checkout");
  } catch {
    /* No stored attempt to remove. */
  }
}
