export const CORE_API_URL = import.meta.env.VITE_API_URL?.replace(/\/+$/, '') ?? '';
export const ADMIN_API_URL =
  import.meta.env.VITE_ADMIN_API_URL?.replace(/\/+$/, '') || CORE_API_URL;
