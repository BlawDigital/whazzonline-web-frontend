import { Bell, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import { sellerRequest, isSeller } from "../seller/api/sellerApi";
type Feed = {
  unreadCount: number;
  notifications: {
    id: string;
    title: string;
    body: string;
    read: boolean;
    orderId?: string;
    merchantId?: string;
    ticketId?: string;
  }[];
};
export function FloatingNotifications() {
  const token = useAppSelector((state) => state.auth.accessToken) || "";
  const { data } = useGetCurrentUserQuery(undefined, { skip: !token });
  const seller = isSeller(data?.user ?? data);
  const [feed, setFeed] = useState<Feed>();
  const [loadedToken, setLoadedToken] = useState("");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const abort = new AbortController();
    if (!token) return;
    const load = () => {
      if (document.visibilityState !== "visible") return;
      sellerRequest<Feed>(
        "/merchants/notifications",
        token,
        "GET",
        undefined,
        abort.signal,
      )
        .then((value) => {
          setFeed(value);
          setLoadedToken(token);
          setError("");
        })
        .catch((cause) => {
          if (!abort.signal.aborted) setError(cause.message);
        });
    };
    load();
    const timer = window.setInterval(load, 60000);
    return () => {
      abort.abort();
      clearInterval(timer);
    };
  }, [token, revision]);
  async function markAll() {
    setBusy(true);
    try {
      await sellerRequest("/merchants/notifications/read-all", token, "POST");
      setRevision((v) => v + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to mark read.");
    } finally {
      setBusy(false);
    }
  }
  if (!token || loadedToken !== token) return null;
  return (
    <>
      <button
        type="button"
        aria-label={`Notifications${feed?.unreadCount ? `, ${feed.unreadCount} unread` : ""}`}
        onClick={() => setOpen(true)}
        className="print:hidden fixed bottom-24 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[#085E55] text-white shadow-lg"
      >
        <Bell size={23} />
        {!!feed?.unreadCount && (
          <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-2 text-xs">
            {feed.unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4"
          onClick={() => setOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="notification-title"
            className="max-h-[80vh] w-full max-w-md overflow-auto rounded-2xl bg-white p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="notification-title" className="text-xl font-semibold">
                Notifications
              </h2>
              <button
                autoFocus
                aria-label="Close notifications"
                onClick={() => setOpen(false)}
              >
                <X />
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-4 text-red-700">
                {error}
              </p>
            )}
            <div className="my-4 flex flex-wrap gap-4">
              <button
                disabled={busy}
                className="text-green-700"
                onClick={() => void markAll()}
              >
                Mark all read
              </button>
              <button
                className="text-green-700"
                onClick={() => setRevision((v) => v + 1)}
              >
                Refresh
              </button>
              {seller && (
                <Link onClick={() => setOpen(false)} to="/seller/notifications">
                  Inventory and price alerts
                </Link>
              )}
            </div>
            {feed?.notifications.length === 0 && <p>No notifications yet.</p>}
            {feed?.notifications.map((item) => (
              <article
                key={item.id}
                className={`my-3 rounded-xl p-4 ${item.read ? "bg-gray-50" : "bg-green-50"}`}
              >
                <h3 className="font-medium">{item.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{item.body}</p>
                {(item.merchantId || item.orderId || item.ticketId) && (
                  <Link
                    onClick={() => setOpen(false)}
                    className="mt-3 block text-sm text-green-700"
                    to={
                      item.ticketId && seller
                        ? `/seller/support/${item.ticketId}`
                        : item.merchantId
                          ? `/vendors/${item.merchantId}`
                          : seller
                            ? `/seller/orders/${item.orderId}`
                            : `/orders/${item.orderId}`
                    }
                  >
                    View update
                  </Link>
                )}
              </article>
            ))}
          </section>
        </div>
      )}
    </>
  );
}

