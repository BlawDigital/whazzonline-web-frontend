import { API_BASE_URL } from "../../core/api/config";
const apiBase = API_BASE_URL;

/** Resolve upload paths returned by the API against the API host. */
export function resolveMediaUrl(value?: string | null): string {
  const source = value?.trim();
  if (!source) return "";
  if (/^(https?:|blob:|data:)/i.test(source)) return source;
  if (/^[a-z][a-z\d+.-]*:/i.test(source)) return "";
  if (source.startsWith("//")) {
    return `${typeof window === "undefined" ? "https:" : window.location.protocol}${source}`;
  }

  if (!apiBase) return source;
  try {
    return new URL(source, `${apiBase.replace(/\/+$/, "")}/`).toString();
  } catch {
    return source;
  }
}
