type ErrorShape = {
  data?: { message?: string | string[]; error?: string };
  error?: string;
  message?: string;
};

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (!error || typeof error !== "object") return fallback;
  const candidate = error as ErrorShape;
  const message = candidate.data?.message;
  if (Array.isArray(message)) return message.join(" ");
  return (
    message ??
    candidate.data?.error ??
    candidate.message ??
    candidate.error ??
    fallback
  );
}
