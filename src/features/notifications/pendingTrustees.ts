import type { ServerOrder } from "../../api/commerce.api";
import { purchaseStatus } from "../orders/orderPresentation";
export type TrusteePrompt = {
  key: string;
  orderId: string;
  merchantId: string;
  merchantName: string;
  confirmedAt: string;
};
export const TRUSTEE_REASON =
  "Added as a trustee after confirming receipt of this order.";
export function pendingTrustees(orders: ServerOrder[]): TrusteePrompt[] {
  const trusted = new Set(
    orders.flatMap((order) => order.trustedVendorIds ?? []),
  );
  const result = new Map<string, TrusteePrompt>();
  const confirmed = [...orders]
    .filter(
      (order) =>
        order.buyerConfirmedAt &&
        order.paymentStatus === "paid" &&
        purchaseStatus(order.status) === "completed",
    )
    .sort(
      (a, b) =>
        Date.parse(b.buyerConfirmedAt!) - Date.parse(a.buyerConfirmedAt!),
    );
  for (const order of confirmed) {
    for (const item of order.items) {
      if (
        !item.vendorId ||
        trusted.has(item.vendorId) ||
        result.has(item.vendorId) ||
        (order.reviewableVendorIds &&
          !order.reviewableVendorIds.includes(item.vendorId))
      )
        continue;
      result.set(item.vendorId, {
        key: `${order.id}:${item.vendorId}`,
        orderId: order.id,
        merchantId: item.vendorId,
        merchantName: item.vendorName,
        confirmedAt: order.buyerConfirmedAt!,
      });
    }
  }
  return [...result.values()];
}
