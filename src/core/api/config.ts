import { normalizeApiUrl } from "./apiUrl";

export const API_BASE_URL = normalizeApiUrl(
  import.meta.env.VITE_API_URL,
  import.meta.env.PROD,
);

export const PUBLIC_URL = import.meta.env.VITE_PUBLIC_URL || "https://whazzonline.com";