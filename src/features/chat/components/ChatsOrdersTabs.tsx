import { Link } from "react-router-dom";
import { useGetCurrentUserQuery } from "../../../api/auth.api";
import { isSeller } from "../../seller/api/sellerApi";
import { useGetActivityQuery } from "../../../api/messaging.api";
import { useAppSelector } from "../../../app/hooks";
export function ChatsOrdersTabs({ active }: { active: "chats" | "orders" }) {
  const { data } = useGetCurrentUserQuery();
  const user = data?.user ?? data;
  const token = useAppSelector((state) => state.auth.accessToken);
  const { data: activity } = useGetActivityQuery(undefined, {
    skip: !token,
    pollingInterval: 10000,
    refetchOnFocus: true,
    refetchOnReconnect: true,
    skipPollingIfUnfocused: true,
  });
  return (
    <nav
      aria-label="Chats and Orders"
      className="mb-7 inline-flex shrink-0 gap-1 rounded-xl bg-[#fafafa] p-2"
    >
      {[
        { id: "chats", label: "Chats", path: "/chat" },
        {
          id: "orders",
          label: "Orders",
          path: isSeller(user) ? "/seller/orders" : "/orders",
        },
      ].map((tab) => (
        <Link
          key={tab.id}
          to={tab.path}
          aria-current={active === tab.id ? "page" : undefined}
          className={`rounded-lg border px-6 py-3 text-sm font-medium sm:px-9 sm:text-base ${active === tab.id ? "border-gray-200 bg-white text-[#22b162]" : "border-transparent text-gray-700"}`}
        >
          {tab.label}
          {!!(tab.id === "chats"
            ? activity?.unreadChats
            : activity?.pendingOrders) && (
            <span className="ml-2 inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 py-0.5 text-xs text-white">
              {Math.min(
                99,
                (tab.id === "chats"
                  ? activity?.unreadChats
                  : activity?.pendingOrders) ?? 0,
              )}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
