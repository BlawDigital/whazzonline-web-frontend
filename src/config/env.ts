const stripTrailingSlash = (value: string) => value.replace(/\/$/, "");

export const env = {
  apiUrl: stripTrailingSlash(import.meta.env.VITE_API_URL ?? "/api"),
} as const;
