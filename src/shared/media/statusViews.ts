import { useCallback, useSyncExternalStore } from "react";
import { useAppSelector } from "../../app/hooks";

const changed = "whazzonline:status-viewed";
const empty: Record<string, number> = {};
const cache = new Map<
  string,
  { raw: string | null; value: Record<string, number> }
>();
export function statusViewKey(token: string | null) {
  if (!token) return "whazzonline:views:guest";
  try {
    const { sub } = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")),
    );
    return `whazzonline:views:${String(sub)}`;
  } catch {
    return "whazzonline:views:guest";
  }
}
function snapshot(key: string) {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    /* Keep views in memory if storage is unavailable. */
  }
  const saved = cache.get(key);
  if (saved && saved.raw === raw) return saved.value;
  let value = empty;
  try {
    const parsed: unknown = JSON.parse(raw ?? "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed))
      value = Object.fromEntries(
        Object.entries(parsed).filter(
          ([, expiry]) => typeof expiry === "number" && expiry > Date.now(),
        ),
      );
  } catch {
    /* Ignore invalid saved data. */
  }
  cache.set(key, { raw, value });
  return value;
}
function subscribe(listener: () => void) {
  window.addEventListener(changed, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(changed, listener);
    window.removeEventListener("storage", listener);
  };
}
export function useStatusViews(kind: "story" | "offer" = "story") {
  const token = useAppSelector((state) => state.auth.accessToken);
  const key = statusViewKey(token);
  const views = useSyncExternalStore(subscribe, () => snapshot(key));
  const markViewed = useCallback(
    (id: string, expiresAt?: string | null) => {
      const current = snapshot(key),
        entry = `${kind}:${id}`;
      if (current[entry] > Date.now()) return;
      const expiry = expiresAt
        ? Date.parse(expiresAt)
        : Date.now() + 24 * 60 * 60 * 1000;
      const value = {
        ...Object.fromEntries(
          Object.entries(current).filter(([, at]) => at > Date.now()),
        ),
        [entry]: expiry,
      };
      let raw: string | null = null;
      try {
        raw = JSON.stringify(value);
        localStorage.setItem(key, raw);
      } catch {
        raw = cache.get(key)?.raw ?? null;
      }
      cache.set(key, { raw, value });
      window.dispatchEvent(new Event(changed));
    },
    [key, kind],
  );
  return {
    isViewed: (id: string) => (views[`${kind}:${id}`] ?? 0) > Date.now(),
    markViewed,
  };
}
