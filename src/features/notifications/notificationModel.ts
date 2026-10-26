export const notificationCategories = [
  "All",
  "Orders",
  "Offers",
  "Promotions",
  "System",
] as const;
export type NotificationCategory = Lowercase<
  (typeof notificationCategories)[number]
>;
export type Notice = {
  id: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  category: NotificationCategory;
  type: string;
  audience?: "buyer" | "seller";
  orderId?: string;
  merchantId?: string;
  ticketId?: string;
  productId?: string;
  offerId?: string;
};
export type NotificationFeed = {
  notifications: Notice[];
  unreadCount: number;
  total: number;
  hasMore: boolean;
};
export function recentNotifications(notifications: Notice[], limit = 5) {
  return [...notifications]
    .sort(
      (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0),
    )
    .slice(0, limit);
}
export function noticeDestination(item: Notice, seller: boolean) {
  if (item.ticketId)
    return seller
      ? `/seller/support/${encodeURIComponent(item.ticketId)}`
      : `/support?ticket=${encodeURIComponent(item.ticketId)}`;
  if (item.orderId)
    return (item.audience ? item.audience === "seller" : seller)
      ? `/seller/orders/${encodeURIComponent(item.orderId)}`
      : `/orders/${encodeURIComponent(item.orderId)}`;
  if (item.productId && item.merchantId)
    return seller && item.type === "inventory"
      ? `/seller/products/${encodeURIComponent(item.productId)}`
      : `/vendors/${encodeURIComponent(item.merchantId)}/products/${encodeURIComponent(item.productId)}`;
  if (item.offerId)
    return `${seller ? "/seller/offers" : "/offers"}?offer=${encodeURIComponent(item.offerId)}`;
  if (item.merchantId) return `/vendors/${encodeURIComponent(item.merchantId)}`;
  return undefined;
}
export function notificationTime(value: string, now = Date.now()) {
  const date = new Date(value),
    seconds = Math.max(0, Math.floor((now - date.getTime()) / 1000));
  if (!Number.isFinite(seconds)) return "";
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60)
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
