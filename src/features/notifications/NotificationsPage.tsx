import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCheck } from "lucide-react";
import AppHeader from "../../components/layout/AppHeader";
import AppFooter from "../onboarding/components/layout/AppFooter";
import { useAppSelector } from "../../app/hooks";
import { useGetCurrentUserQuery } from "../../api/auth.api";
import { isSeller } from "../seller/api/sellerApi";
import {
  notificationCategories,
  noticeDestination,
  type Notice,
  type NotificationCategory,
} from "./notificationModel";
import { useNotifications } from "./useNotifications";
import { NotificationRow } from "./NotificationRow";
import { TrusteePrompts } from "./TrusteePrompts";
export default function NotificationsPage() {
  const token = useAppSelector((s) => s.auth.accessToken) || "";
  const { data } = useGetCurrentUserQuery(undefined, { skip: !token });
  const seller = isSeller(data?.user ?? data);
  const navigate = useNavigate();
  const [category, setCategory] = useState<NotificationCategory>("all");
  const [limit, setLimit] = useState(20);
  const { feed, error, busy, refresh, markRead } = useNotifications(
    token,
    category,
    limit,
  );
  async function open(item: Notice) {
    if (!item.read && !(await markRead(item))) return;
    const destination = noticeDestination(item, seller);
    if (destination) navigate(destination);
  }
  return (
    <div className="min-h-screen bg-white font-[Poppins,sans-serif] text-[#202020]">
      <AppHeader />
      <main className="mx-auto min-h-[65vh] w-[88.4%] max-w-360 pb-14 pt-8 sm:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold sm:text-3xl">Notifications</h1>
          <button
            disabled={!feed?.unreadCount || busy}
            onClick={() => void markRead()}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 disabled:opacity-50"
          >
            <CheckCheck size={20} />
            Mark all as read
          </button>
        </div>
        <div
          role="tablist"
          aria-label="Notification categories"
          className="mt-10 flex gap-5 overflow-x-auto border-b border-gray-200 sm:mt-12 sm:gap-8"
        >
          {notificationCategories.map((label) => (
            <button
              role="tab"
              aria-selected={category === label.toLowerCase()}
              key={label}
              onClick={() => {
                setCategory(label.toLowerCase() as NotificationCategory);
                setLimit(20);
              }}
              className={`shrink-0 border-b-2 px-4 pb-4 pt-2 text-sm ${category === label.toLowerCase() ? "border-[#22b162] font-semibold text-[#22b162]" : "border-transparent text-gray-600"}`}
            >
              {label}
            </button>
          ))}
        </div>
        {!token ? (
          <p className="py-12">
            <Link className="text-green-700 underline" to="/auth/login">
              Sign in
            </Link>{" "}
            to view your notifications.
          </p>
        ) : (
          <div
            role="tabpanel"
            aria-label={`${category} notifications`}
            className="mt-8 space-y-3 sm:mt-10"
          >
            {!!data &&
              !seller &&
              (category === "all" || category === "orders") && (
                <TrusteePrompts key={token} token={token} />
              )}
            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 p-4 text-sm text-red-700"
              >
                {error}
                <button className="ml-4 underline" onClick={refresh}>
                  Try again
                </button>
              </div>
            )}
            {!feed && !error && (
              <p role="status" className="py-12 text-gray-500">
                Loading notifications…
              </p>
            )}
            {feed?.notifications.map((item) => (
              <NotificationRow
                key={item.id}
                item={item}
                disabled={busy}
                onOpen={() => void open(item)}
              />
            ))}
            {feed && !feed.notifications.length && (
              <p className="py-12 text-center text-gray-500">
                {category === "all"
                  ? "No notifications yet."
                  : `No ${category} notifications yet.`}
              </p>
            )}
            {feed?.hasMore && (
              <button
                className="mx-auto block rounded-full border px-8 py-3 text-sm"
                onClick={() => setLimit((v) => v + 20)}
              >
                Show more notifications
              </button>
            )}
          </div>
        )}
        {seller && (
          <Link
            to="/seller/notifications"
            className="mt-8 inline-block text-sm text-green-700 underline"
          >
            Inventory alerts and notification settings
          </Link>
        )}
      </main>
      <AppFooter light />
    </div>
  );
}
