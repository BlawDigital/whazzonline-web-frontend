import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  CreditCard,
  MapPin,
} from "lucide-react";
import {
  useConfirmOrderDeliveryMutation,
  useGetCartQuery,
} from "../../../api/commerce.api";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { MediaImage } from "../../../shared/media/MediaImage";
import { CommerceLayout } from "../../checkout/components/CommerceLayout";
import { formatNaira } from "../../checkout/utils/currency";
import { normalizeOrderStatus } from "../../seller/orders/orderPresentation";
import { ReorderButton } from "../components/ReorderButton";
import {
  canConfirmDelivery,
  deliveryDate,
  orderReference,
  purchaseStatus,
} from "../orderPresentation";
export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { data, isLoading, error, refetch } = useGetCartQuery(undefined, {
    pollingInterval: 15000,
  });
  const [confirm, { isLoading: confirming }] =
    useConfirmOrderDeliveryMutation();
  const [confirmingDialog, setConfirmingDialog] = useState(false);
  const [actionError, setActionError] = useState("");
  const order = [
    ...(data?.ongoingOrders || []),
    ...(data?.completedOrders || []),
  ].find((entry) => entry.id === orderId);
  if (isLoading || error || !order)
    return (
      <CommerceLayout>
        <main className="mx-auto max-w-xl px-5 py-20 text-center">
          {isLoading ? (
            <LoadingSkeleton label="Loading order" />
          ) : (
            <>
              <p role="alert">
                {error ? "We could not load this order." : "Order not found."}
              </p>
              <button onClick={() => void refetch()} className="mt-4 underline">
                Try again
              </button>
              <Link to="/orders" className="ml-4 underline">
                My Purchases
              </Link>
            </>
          )}
        </main>
      </CommerceLayout>
    );
  const state = purchaseStatus(order.status);
  const canonical = normalizeOrderStatus(order.status);
  const banner = {
    new: {
      title: "New Order",
      description: "Orders awaiting processing/confirmation.",
      color: "bg-orange-50/60 text-orange-500",
    },
    ongoing: {
      title: "Order Processing",
      description: "Confirmed orders being prepared, shipped or delivered.",
      color: "bg-amber-50/60 text-amber-500",
    },
    rejected: {
      title: "Order Rejected",
      description:
        "This order was not accepted. Contact the merchant or support for the reason and any refund arrangements.",
      color: "bg-red-50/60 text-red-500",
    },
    completed: {
      title: "Order Delivered",
      description: order.completedAt
        ? `Your order was delivered on ${deliveryDate(order.completedAt)}.`
        : "Your order has been delivered.",
      color: "bg-green-50/60 text-[#22b162]",
    },
    unknown: {
      title: "Order Status",
      description:
        "The latest order status is unavailable. Please contact support.",
      color: "bg-gray-50 text-gray-600",
    },
  }[state];
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal =
    order.paymentSummary?.subtotal ??
    order.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const completeStage =
    canonical === "delivered"
      ? 4
      : canonical === "out_for_delivery"
        ? 3
        : canonical === "ready"
          ? 1
          : 0;
  const paymentLabels: Record<string, string> = {
    pay_on_delivery: "Direct merchant payment",
    bank: "Bank transfer",
    card: "Card",
    wallet: "Wallet",
    bnpl: "Buy now, pay later",
  };
  const notice = (location.state as { notice?: string } | null)?.notice;
  async function complete() {
    setActionError("");
    try {
      await confirm(order!.id).unwrap();
      setConfirmingDialog(false);
      navigate("/notifications", { state: { confirmedOrderId: order!.id } });
    } catch (cause) {
      setActionError(
        getApiErrorMessage(
          cause,
          "Unable to confirm delivery. Please try again.",
        ),
      );
    }
  }
  return (
    <CommerceLayout>
      <main className="mx-auto w-[88.4%] max-w-[1440px] py-8 pb-16 max-sm:w-[92%]">
        <h1 className="mb-8 flex items-center gap-2 text-xl font-medium sm:text-[28px]">
          <Link to="/orders" aria-label="Back to My Purchases">
            <ChevronLeft size={22} />
          </Link>
          Order Details #{orderReference(order.id)}
        </h1>
        {notice && (
          <p
            role="status"
            className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700"
          >
            {notice}
          </p>
        )}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.84fr)_minmax(320px,1fr)] lg:gap-[8%]">
          <div className="min-w-0">
            <section
              className={`rounded-2xl p-5 ${banner.color}`}
              aria-label="Order status"
            >
              <h2 className="flex items-center gap-2 text-lg font-medium">
                <AlertCircle size={22} fill="currentColor" stroke="white" />
                {banner.title}
              </h2>
              <p className="mt-2 text-xs leading-5 text-gray-500">
                {banner.description}
              </p>
            </section>
            <h2 className="my-9 text-lg font-bold">
              Items ({order.items.length})
            </h2>
            <div className="grid gap-6 sm:gap-9">
              {order.items.map((item) => (
                <article
                  key={item.id}
                  className="grid grid-cols-[90px_minmax(0,1fr)] items-center gap-4 rounded-2xl border border-gray-200 p-4 sm:min-h-[196px] sm:grid-cols-[175px_minmax(0,1fr)_auto] sm:gap-7 sm:p-5"
                >
                  <MediaImage
                    src={item.imageUri}
                    kind="product"
                    alt={item.name}
                    className="aspect-[1.13] w-full rounded-lg border border-gray-100 bg-gray-50 object-contain p-2"
                  />
                  <div className="min-w-0">
                    <Link
                      to={`/vendors/${item.vendorId}/products/${item.productId}`}
                      className="block truncate text-sm font-bold uppercase sm:text-base"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-1 text-xs text-gray-500">
                      Store: {item.vendorName}
                    </p>
                    <p className="mt-4 text-xs text-gray-500">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <strong className="col-start-2 text-base sm:col-auto">
                    {formatNaira(item.unitPrice * item.quantity)}
                  </strong>
                </article>
              ))}
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 sm:mt-14">
              <section className="min-h-36 rounded-2xl border border-gray-200 p-5">
                <h2 className="flex items-center gap-2 text-sm font-bold text-gray-600">
                  <MapPin size={20} className="text-[#22b162]" />
                  Delivery Address
                </h2>
                <p className="mt-6 whitespace-pre-line text-xs leading-5 text-gray-500">
                  {order.deliveryAddress || "No delivery address recorded"}
                </p>
              </section>
              <section className="min-h-36 rounded-2xl border border-gray-200 p-5">
                <h2 className="flex items-center gap-2 text-sm font-bold text-gray-600">
                  <CreditCard size={20} className="text-gray-400" />
                  Payment Method
                </h2>
                <p className="mt-6 text-xs text-gray-500">
                  {paymentLabels[order.paymentMethod || ""] ||
                    order.paymentMethod ||
                    "See merchant invoice"}
                </p>
                <p className="mt-2 text-xs capitalize text-gray-500">
                  {order.paymentStatus?.replaceAll("_", " ")}
                </p>
                {!!order.invoices?.length && (
                  <div className="mt-2 flex flex-wrap gap-3">
                    {order.invoices.map((invoice, index) => (
                      <Link
                        key={invoice.id}
                        to={`/invoices/${invoice.id}`}
                        className="text-xs text-[#168847] underline"
                      >
                        {invoice.status === "PAID"
                          ? "Invoice / Receipt"
                          : "View invoice"}
                        {order.invoices!.length > 1 ? ` ${index + 1}` : ""}
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
          <aside className="min-w-0">
            <section className="rounded-2xl border border-gray-200 bg-[#fafafa] p-5 sm:p-7 sm:py-10 lg:min-h-[474px]">
              <h2 className="border-b border-gray-200 pb-5 text-lg font-bold">
                Order Summary
              </h2>
              <dl className="space-y-5 py-5 text-sm text-gray-500">
                {[
                  [`Subtotal (${count} items)`, subtotal],
                  ["Delivery Fee", order.paymentSummary?.deliveryFee ?? 0],
                  ["Service Charge", order.paymentSummary?.serviceFee ?? 0],
                ].map(([label, value]) => (
                  <div
                    key={String(label)}
                    className="flex justify-between gap-3"
                  >
                    <dt>{label}</dt>
                    <dd className="text-gray-900">
                      {formatNaira(Number(value))}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex items-center justify-between gap-3 border-t border-gray-200 pt-5 font-bold">
                <span>Total Amount</span>
                <strong className="text-xl text-[#22b162]">
                  {formatNaira(order.total)}
                </strong>
              </div>
              <div className="mx-auto mt-8 grid max-w-[310px] gap-3">
                <ReorderButton
                  order={order}
                  label="Re-order Now"
                  className="min-h-14 w-full rounded-xl font-semibold"
                />
              </div>
            </section>
            <section
              className="mt-12 px-3 sm:mt-16"
              aria-label="Delivery tracking"
            >
              <h2 className="mb-7 text-lg">Track</h2>
              <ol className="grid gap-5">
                {[
                  "Ready for pick up",
                  "Picked up",
                  "In Transit",
                  "Delivered",
                ].map((label, index) => {
                  const done = index < completeStage;
                  return (
                    <li
                      key={label}
                      className={`flex items-center gap-4 text-xs ${done ? "text-[#22b162]" : "text-gray-400"}`}
                    >
                      <span className="min-w-[110px]">{label}</span>
                      <span
                        className={`relative mx-2 min-w-0 flex-1 border-t border-dashed ${done ? "border-[#22b162] before:absolute before:-left-px before:-top-[3px] before:h-1 before:w-1 before:rounded-full before:bg-[#22b162] after:absolute after:-right-px after:-top-[3px] after:h-1 after:w-1 after:rounded-full after:bg-[#22b162]" : "border-transparent"}`}
                      />
                      <span
                        className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${done ? "bg-[#22b162] text-white" : "bg-[#f1faf5]"}`}
                      >
                        {done && <Check size={13} />}
                      </span>
                    </li>
                  );
                })}
              </ol>
              <button
                disabled={!canConfirmDelivery(order) || confirming}
                onClick={() => setConfirmingDialog(true)}
                className="mx-auto mt-12 block min-h-14 w-full max-w-[310px] rounded-xl border border-[#22b162] bg-[#22b162] px-5 text-sm font-bold text-white disabled:border-gray-100 disabled:bg-white disabled:font-normal disabled:text-gray-400"
              >
                {confirming
                  ? "Confirming…"
                  : order.buyerConfirmedAt
                    ? "Delivery confirmed"
                    : "Confirm delivery"}
              </button>
              {state === "ongoing" && order.paymentStatus !== "paid" && (
                <p className="mt-3 text-center text-xs text-gray-500">
                  Payment must be confirmed before confirming delivery.
                </p>
              )}
            </section>
          </aside>
        </div>
        {order.buyerConfirmedAt && state === "completed" && (
          <div className="mx-auto mt-16 grid max-w-[350px] gap-3">
            {order.returnStatus ? (
              <p className="rounded-xl bg-green-50 p-4 text-center text-sm text-green-700">
                Return requested
              </p>
            ) : (
              <Link
                to={`/orders/${order.id}/return`}
                className="rounded-xl bg-[#22b162] px-5 py-4 text-center text-sm font-bold text-white"
              >
                Return Item
              </Link>
            )}
            <Link
              to={`/orders/${order.id}/report`}
              className="rounded-xl border border-gray-100 px-5 py-4 text-center text-sm font-bold"
            >
              Report Issue
            </Link>
          </div>
        )}
        {state !== "completed" && (
          <Link
            to={`/orders/${order.id}/report`}
            className="mx-auto mt-12 block w-fit text-sm text-gray-600 underline"
          >
            Report an issue with this order
          </Link>
        )}
        {confirmingDialog && (
          <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-5">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="confirm-delivery-title"
              className="w-full max-w-sm rounded-2xl bg-white p-6"
            >
              <h2 id="confirm-delivery-title" className="text-lg font-semibold">
                Have you received all items?
              </h2>
              <p className="mt-3 text-sm text-gray-600">
                Confirm only after you have received this order from all
                merchants.
              </p>
              {actionError && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                  {actionError}
                </p>
              )}
              <div className="mt-6 flex justify-end gap-4">
                <button
                  autoFocus
                  disabled={confirming}
                  onClick={() => setConfirmingDialog(false)}
                >
                  Cancel
                </button>
                <button
                  disabled={confirming}
                  onClick={() => void complete()}
                  className="rounded-full bg-[#22b162] px-5 py-3 text-sm text-white"
                >
                  {confirming ? "Confirming…" : "Yes, received"}
                </button>
              </div>
            </section>
          </div>
        )}
      </main>
    </CommerceLayout>
  );
}
