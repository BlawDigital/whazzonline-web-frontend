import type { ServerOrder } from "../../api/commerce.api";
import { normalizeOrderStatus } from "../seller/orders/orderPresentation";

export type PurchaseStatus =
  "new" | "ongoing" | "completed" | "rejected" | "unknown";
export function purchaseStatus(status: string): PurchaseStatus {
  switch (normalizeOrderStatus(status)) {
    case "pending":
      return "new";
    case "processing":
    case "ready":
    case "out_for_delivery":
      return "ongoing";
    case "delivered":
      return "completed";
    case "rejected":
      return "rejected";
    default:
      return "unknown";
  }
}
export const purchaseLabels: Record<PurchaseStatus, string> = {
  new: "New",
  ongoing: "Ongoing",
  completed: "Completed",
  rejected: "Rejected",
  unknown: "Status unavailable",
};
export const purchaseColors: Record<PurchaseStatus, string> = {
  new: "bg-orange-50 text-orange-500",
  ongoing: "bg-amber-50 text-amber-500",
  completed: "bg-green-50 text-[#22b162]",
  rejected: "bg-red-50 text-red-500",
  unknown: "bg-gray-100 text-gray-500",
};
export function orderWithinDays(
  createdAt: string | undefined,
  days: string,
  now = Date.now(),
) {
  if (days === "all") return true;
  const timestamp = Date.parse(createdAt || "");
  return (
    Number.isFinite(timestamp) && timestamp >= now - Number(days) * 86400000
  );
}
export function canConfirmDelivery(
  order: Pick<ServerOrder, "status" | "paymentStatus" | "buyerConfirmedAt">,
) {
  return (
    order.paymentStatus === "paid" &&
    !order.buyerConfirmedAt &&
    ["ongoing", "completed"].includes(purchaseStatus(order.status))
  );
}
export function orderReference(id: string) {
  return /^(ORD|FD)-/i.test(id)
    ? id.toUpperCase()
    : `ORD-${id.slice(0, 8).toUpperCase()}`;
}
export function deliveryDate(value: string) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  const day = date.getDate();
  const suffix =
    day % 100 >= 11 && day % 100 <= 13
      ? "th"
      : ({ 1: "st", 2: "nd", 3: "rd" }[day % 10] ?? "th");
  return `${date.toLocaleDateString("en-GB", { weekday: "long" })}, ${day}${suffix} ${date.toLocaleDateString("en-GB", { month: "short", year: "numeric" })}`;
}
export function downloadOrdersCsv(rows: Array<Array<string | number>>) {
  const csv = rows
    .map((row) =>
      row
        .map((value) => {
          const text = String(value);
          // Spreadsheet formulas must remain text when names come from customers.
          const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
          return `"${safe.replaceAll('"', '""')}"`;
        })
        .join(","),
    )
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "whazzonline-orders.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}
