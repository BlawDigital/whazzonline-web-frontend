import type { OrderStatus, SellerOrder } from "./types";
export const statusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Accepted",
  ready: "Ready for Pickup",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  rejected: "Rejected",
};
export const stages = [
  "processing",
  "ready",
  "out_for_delivery",
  "delivered",
] as const;
export function normalizeOrderStatus(status: string): OrderStatus {
  const canonical = status.toLowerCase().replaceAll("-", "_");
  const aliases: Record<string, OrderStatus> = {
    confirmed: "pending",
    new: "pending",
    accepted: "processing",
    ready_for_pickup: "ready",
    picked_up: "out_for_delivery",
    in_transit: "out_for_delivery",
    cancelled: "rejected",
    canceled: "rejected",
  };
  return aliases[canonical] ?? (canonical as OrderStatus);
}
export function normalizeSellerOrder(order: SellerOrder): SellerOrder {
  return {
    ...order,
    status: normalizeOrderStatus(order.status),
    history: order.history.map((event) => ({
      ...event,
      status: normalizeOrderStatus(event.status),
    })),
  };
}
export function nextStatus(status: OrderStatus): OrderStatus | undefined {
  const index = stages.indexOf(
    normalizeOrderStatus(status) as (typeof stages)[number],
  );
  return index < 0 ? undefined : stages[index + 1];
}
export function matchesOrder(
  order: SellerOrder,
  filter: string,
  search: string,
) {
  const matchesStatus =
    filter === "all" ||
    (filter === "accepted"
      ? stages.some((status) => status === order.status)
      : filter === order.status);
  return (
    matchesStatus &&
    `${order.displayId} ${order.id} ${order.customer.name} ${order.items.map((i) => i.name).join(" ")}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );
}
export function orderDate(value: string) {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
