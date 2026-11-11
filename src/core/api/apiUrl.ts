export function normalizeApiUrl(value: string | undefined, production = false) {
  if (!value?.trim()) throw new Error("VITE_API_URL must be configured.");
  const url = new URL(value.trim());
  const local =
    /^(localhost|.*\.localhost|127(?:\.\d+){3}|0\.0\.0\.0|\[::1\])$/i.test(
      url.hostname,
    );
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    (production && (url.protocol !== "https:" || local))
  )
    throw new Error(
      "VITE_API_URL must be a public HTTPS API URL for production.",
    );
  return url.href.replace(/\/+$/, "");
}
