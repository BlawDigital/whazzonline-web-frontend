type ApiErrorShape = {
  status?:
    number | "FETCH_ERROR" | "PARSING_ERROR" | "TIMEOUT_ERROR" | "CUSTOM_ERROR";
  data?: unknown;
  error?: string;
};

function extractServerMessage(data: unknown) {
  if (!data || typeof data !== "object") return "";
  const value = data as { message?: unknown };
  if (Array.isArray(value.message)) {
    return value.message
      .filter((item): item is string => typeof item === "string")
      .join(" ");
  }
  return typeof value.message === "string" ? value.message : "";
}

function knownSafeMessage(message: string) {
  const value = message.toLowerCase();

  if (
    value.includes("invalid email") &&
    (value.includes("phone") || value.includes("password"))
  ) {
    return "Those login details do not match an account. Check them and try again.";
  }
  if (value.includes("incorrect") && value.includes("verification code")) {
    return "That verification code is not correct. Check the code and try again.";
  }
  if (value.includes("verification code has expired")) {
    return "That verification code has expired. Request a new one to continue.";
  }
  if (value.includes("no verification code found")) {
    return "We could not find an active verification code. Request a new one to continue.";
  }
  if (value.includes("too many incorrect attempts")) {
    return "There have been too many incorrect attempts. Request a new code to continue.";
  }
  if (value.includes("already exists")) {
    return value.includes("email")
      ? "An account already uses this email address. Try signing in instead."
      : "An account already uses this phone number. Try signing in instead.";
  }
  if (value.includes("has not been verified")) {
    return "Please verify your contact details before creating the account.";
  }
  if (value.includes("valid email")) return "Enter a valid email address.";
  if (value.includes("valid phone")) return "Enter a valid phone number.";
  if (value.includes("password") && value.includes("8")) {
    return "Use a password with at least 8 characters.";
  }
  return null;
}

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (!error || typeof error !== "object") return fallback;
  const candidate = error as ApiErrorShape;

  if (candidate.status === "FETCH_ERROR") {
    if (candidate.error?.includes("taking longer than expected"))
      return "The connection is taking longer than expected. Please try again.";
    return "We could not connect to Whazzonline. Please try again in a moment.";
  }
  if (candidate.status === "TIMEOUT_ERROR") {
    return "The connection is taking longer than expected. Please try again.";
  }
  if (
    candidate.status === "PARSING_ERROR" ||
    candidate.status === "CUSTOM_ERROR"
  ) {
    return "We received an unexpected response. Please try again in a moment.";
  }
  if (candidate.status === 429) {
    return "You have tried a few times. Please wait a moment before trying again.";
  }
  if (candidate.status === 404) {
    const message = extractServerMessage(candidate.data).toLowerCase();
    if (message.includes("product") || message.includes("cart item")) {
      return "An item is no longer available. Remove it from your cart and choose an available product.";
    }
    if (message.includes("seller")) {
      return "This seller is no longer available. Choose another store.";
    }
    if (message.includes("conversation")) {
      return "This conversation is no longer available. Open a new chat from the seller's store.";
    }
    return "This item or page is no longer available. Refresh and try again.";
  }
  if (typeof candidate.status === "number" && candidate.status >= 500) {
    return "Whazzonline is temporarily unavailable. Please try again in a moment.";
  }

  return knownSafeMessage(extractServerMessage(candidate.data)) ?? fallback;
}
