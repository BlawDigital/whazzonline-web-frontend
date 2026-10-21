import {
  AlertTriangle,
  CheckCircle2,
  Settings,
  ShoppingBag,
  Tag,
  Megaphone,
  Bell,
} from "lucide-react";
import { notificationTime, type Notice } from "./notificationModel";
export function NotificationRow({
  item,
  onOpen,
  disabled,
  compact = false,
}: {
  item: Notice;
  onOpen: () => void;
  disabled?: boolean;
  compact?: boolean;
}) {
  const warning = /reject|dispute|failed/i.test(item.title);
  const payment = /receipt|payment/i.test(item.title);
  const Icon = warning
    ? AlertTriangle
    : payment
      ? CheckCircle2
      : item.category === "orders"
        ? ShoppingBag
        : item.category === "offers"
          ? Tag
          : item.category === "promotions"
            ? Megaphone
            : item.category === "system"
              ? Settings
              : Bell;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onOpen}
      aria-label={`${item.read ? "" : "Unread: "}${item.title}`}
      className={`relative flex w-full items-start gap-4 rounded-[20px] border border-gray-100 text-left transition hover:border-green-300 focus-visible:outline-2 focus-visible:outline-green-600 disabled:opacity-60 ${compact ? "p-4" : "px-5 py-6 sm:px-8"} ${item.read ? "bg-white" : "bg-[#f9f9f9]"}`}
    >
      {!item.read && (
        <span
          aria-label="Unread"
          className="absolute left-2 top-10 h-1.5 w-1.5 rounded-full bg-[#ff3c48]"
        />
      )}
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${warning ? "bg-red-50 text-red-500" : item.category === "orders" && !payment ? "bg-[#e6f4ec] text-[#22b162]" : item.category === "offers" || item.category === "promotions" ? "bg-orange-50 text-orange-500" : "bg-gray-50 text-gray-400"}`}
      >
        <Icon size={21} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="font-bold text-[#202020]">{item.title}</span>
          <time
            dateTime={item.createdAt}
            title={new Date(item.createdAt).toLocaleString()}
            className="text-xs font-normal text-gray-400"
          >
            {notificationTime(item.createdAt)}
          </time>
        </span>
        <span
          className={`mt-1 block text-sm leading-relaxed text-[#737373] ${compact ? "line-clamp-2" : ""}`}
        >
          {item.body}
        </span>
      </span>
    </button>
  );
}
