import { useCallback, useEffect, useRef, useState } from "react";
import { sellerRequest } from "../seller/api/sellerApi";
import type {
  Notice,
  NotificationCategory,
  NotificationFeed,
} from "./notificationModel";
const changed = "whazz-notifications-changed";
export function useNotifications(
  token: string,
  category: NotificationCategory = "all",
  limit = 20,
) {
  const [feed, setFeed] = useState<NotificationFeed>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const [loaded, setLoaded] = useState("");
  const mutation = useRef(false);
  const key = `${token}:${category}:${limit}`;
  const refresh = useCallback(() => setRevision((v) => v + 1), []);
  useEffect(() => {
    if (!token) return;
    const abort = new AbortController();
    let pending = false;
    const load = async () => {
      if (pending || document.visibilityState === "hidden") return;
      pending = true;
      try {
        let data: NotificationFeed = {
          notifications: [],
          unreadCount: 0,
          total: 0,
          hasMore: true,
        };
        do {
          const page = await sellerRequest<NotificationFeed>(
            `/merchants/notifications?category=${category}&limit=${Math.min(100, limit - data.notifications.length)}&offset=${data.notifications.length}`,
            token,
            "GET",
            undefined,
            abort.signal,
          );
          data = {
            ...page,
            notifications: [...data.notifications, ...page.notifications],
          };
          if (!page.notifications.length) break;
        } while (
          data.hasMore &&
          data.notifications.length < limit &&
          !abort.signal.aborted
        );
        if (!abort.signal.aborted) {
          setFeed(data);
          setLoaded(key);
          setError("");
        }
      } catch (cause) {
        if (!abort.signal.aborted)
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load notifications.",
          );
      } finally {
        pending = false;
      }
    };
    void load();
    const timer = window.setInterval(load, 60000);
    document.addEventListener("visibilitychange", load);
    window.addEventListener(changed, load);
    return () => {
      abort.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
      window.removeEventListener(changed, load);
    };
  }, [token, category, limit, revision, key]);
  async function markRead(item?: Notice) {
    if (!token || mutation.current || item?.read) return;
    mutation.current = true;
    setBusy(true);
    try {
      await sellerRequest(
        `/merchants/notifications/${item ? `${encodeURIComponent(item.id)}/read` : "read-all"}`,
        token,
        "POST",
      );
      window.dispatchEvent(new Event(changed));
      refresh();
      return true;
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to mark notifications as read.",
      );
      return false;
    } finally {
      mutation.current = false;
      setBusy(false);
    }
  }
  return {
    feed: loaded === key ? feed : undefined,
    error,
    busy,
    refresh,
    markRead,
  };
}
