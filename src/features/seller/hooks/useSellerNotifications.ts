import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { SellerContext } from "../components/layout/SellerLayout";
import { sellerRequest } from "../api/sellerApi";
import type {
  NotificationFeed,
  NotificationSettings,
} from "../types/notifications";
export function useSellerNotifications(
  search: string,
  type: string,
  page: number,
) {
  const { token } = useOutletContext<SellerContext>();
  const [feed, setFeed] = useState<NotificationFeed>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError("");
      sellerRequest<NotificationFeed>(
        `/seller/notifications?${new URLSearchParams({ search, type, page: String(page) })}`,
        token,
        "GET",
        undefined,
        abort.signal,
      )
        .then(setFeed)
        .catch((cause) => {
          if (!abort.signal.aborted) setError(cause.message);
        })
        .finally(() => {
          if (!abort.signal.aborted) setLoading(false);
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [token, search, type, page, revision]);
  async function mutate(path: string, method: string, body?: object) {
    setBusy(true);
    setError("");
    try {
      await sellerRequest(path, token, method, body);
      setRevision((v) => v + 1);
      return true;
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to update notifications.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }
  return {
    feed,
    error,
    loading,
    busy,
    reload: () => setRevision((v) => v + 1),
    markRead: (ids?: string[]) =>
      mutate(
        ids ? "/seller/notifications/read" : "/seller/notifications/read-all",
        ids ? "PATCH" : "POST",
        ids ? { ids } : undefined,
      ),
    getSettings: () =>
      sellerRequest<NotificationSettings>(
        "/seller/notifications/settings",
        token,
      ),
    saveSettings: (settings: NotificationSettings) =>
      mutate("/seller/notifications/settings", "PATCH", settings),
  };
}
