import { Bell, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import { isSeller } from "../seller/api/sellerApi";
import { useNotifications } from "../notifications/useNotifications";
import { NotificationRow } from "../notifications/NotificationRow";
import {
  noticeDestination,
  recentNotifications,
  type Notice,
} from "../notifications/notificationModel";
export function FloatingNotifications() {
  const token = useAppSelector((s) => s.auth.accessToken) || "";
  const { data } = useGetCurrentUserQuery(undefined, { skip: !token });
  const seller = isSeller(data?.user ?? data);
  const navigate = useNavigate();
  const location = useLocation();
  const { feed, error, busy, refresh, markRead } = useNotifications(
    token,
    "all",
    5,
  );
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const viewKey = `${location.pathname}:${token}`;
  const open = openedAt === viewKey;
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) {
      dialog.current?.showModal();
      refresh();
    } else if (dialog.current?.open) {
      dialog.current.close();
      trigger.current?.focus();
    }
  }, [open, refresh]);
  async function view(item: Notice) {
    if (!item.read && !(await markRead(item))) return;
    const destination = noticeDestination(item, seller);
    if (destination) {
      setOpenedAt(null);
      navigate(destination);
    }
  }
  if (!token || location.pathname === "/notifications") return null;
  return (
    <>
      <button
        ref={trigger}
        aria-label={`Notifications${feed?.unreadCount ? `, ${feed.unreadCount} unread` : ""}`}
        onClick={() => setOpenedAt(viewKey)}
        className="print:hidden fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[60] flex h-11 w-11 items-center justify-center rounded-full bg-[#085E55] text-white shadow-lg lg:bottom-24 lg:right-5 lg:h-14 lg:w-14"
      >
        <Bell size={23} />
        {!!feed?.unreadCount && (
          <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[10px] leading-none">
            {feed.unreadCount > 99 ? "99+" : feed.unreadCount}
          </span>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="notification-title"
        onCancel={() => setOpenedAt(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpenedAt(null);
        }}
        className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%_-_2rem)] max-w-lg overflow-hidden rounded-2xl bg-white p-0 text-[#202020] shadow-xl backdrop:bg-black/30"
      >
        <div className="flex max-h-[85dvh] flex-col p-5">
          <div className="flex items-center justify-between">
            <h2 id="notification-title" className="text-xl font-semibold">
              Notifications
            </h2>
            <button
              autoFocus
              aria-label="Close notifications"
              onClick={() => setOpenedAt(null)}
            >
              <X />
            </button>
          </div>
          <div className="my-4 flex justify-between gap-3 text-sm">
            <span className="text-gray-500">Latest five updates</span>
            <button
              disabled={busy || !feed?.unreadCount}
              className="text-green-700 disabled:opacity-40"
              onClick={() => void markRead()}
            >
              Mark all as read
            </button>
          </div>
          {error && (
            <p role="alert" className="my-4 text-sm text-red-700">
              {error}
              <button onClick={refresh} className="ml-3 underline">
                Try again
              </button>
            </p>
          )}
          {!feed && !error && <p role="status">Loading notifications…</p>}
          {feed?.notifications.length === 0 && (
            <p className="py-6 text-sm text-gray-500">No notifications yet.</p>
          )}
          <div
            className="min-h-0 space-y-2 overflow-y-auto"
            aria-label="Five most recent notifications"
          >
            {recentNotifications(feed?.notifications ?? []).map((item) => (
              <NotificationRow
                compact
                key={item.id}
                item={item}
                disabled={busy}
                onOpen={() => void view(item)}
              />
            ))}
          </div>
          <Link
            to="/notifications"
            onClick={() => setOpenedAt(null)}
            className="mt-5 block shrink-0 rounded-full bg-[#22b162] px-6 py-3 text-center text-sm font-medium text-white"
          >
            View all notifications
          </Link>
        </div>
      </dialog>
    </>
  );
}
