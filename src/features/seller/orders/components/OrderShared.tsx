import { AlertCircle, ChevronLeft, Check, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import type { OrderStatus, SellerOrder } from "../types";
import { orderDate, stages, statusLabels } from "../orderPresentation";
import "../orders.css";

export function OrderHeading({
  children,
  to = "/seller/orders",
}: {
  children: ReactNode;
  to?: string;
}) {
  return (
    <h1 className="order-heading">
      <Link to={to} aria-label="Back">
        <ChevronLeft size={22} />
      </Link>
      {children}
    </h1>
  );
}
export function OrderBreadcrumb({
  order,
  label,
}: {
  order: SellerOrder;
  label: string;
}) {
  return (
    <p className="order-breadcrumb">
      <Link to={`/seller/orders/${order.id}`}>Order #{order.displayId}</Link>
      <span>/</span>
      {label}
    </p>
  );
}
export function OrderError({
  error,
  retry,
}: {
  error: string;
  retry?: () => void;
}) {
  return error ? (
    <p role="alert" className="order-error">
      {error} {retry && <button onClick={retry}>Try again</button>}
    </p>
  ) : null;
}
export function OrderSupport({
  orderId,
  past = false,
}: {
  orderId?: string;
  past?: boolean;
}) {
  return (
    <aside className="order-support">
      <h2>
        <AlertCircle size={22} fill="#ff8b20" color="white" />
        {past ? "Issue with a past order?" : "Merchant Support"}
      </h2>
      <p>
        {past
          ? "If you need to review a dispute or process a manual refund for an older transaction, please contact our merchant support."
          : "Having trouble with this order? Report a dispute or contact our account manager."}
      </p>
      <Link
        className="seller-button secondary"
        to={orderId ? `/seller/orders/${orderId}/report` : "/seller/support"}
      >
        {past ? "Contact Support" : "Report Dispute"}
      </Link>
    </aside>
  );
}
export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span className={`order-status ${status}`}>{statusLabels[status]}</span>
  );
}
export function OrderTimeline({
  order,
  tracking = false,
}: {
  order: SellerOrder;
  tracking?: boolean;
}) {
  const current = stages.indexOf(order.status as (typeof stages)[number]) + 1;
  const entries = [
    { key: "accepted", status: "processing", label: "Order Accepted" },
    { key: "processing", status: "processing", label: "Preparing Order" },
    { key: "ready", status: "ready", label: "Ready for Pickup" },
    {
      key: "out_for_delivery",
      status: "out_for_delivery",
      label: "Out for Delivery",
    },
    { key: "delivered", status: "delivered", label: "Delivered" },
  ];
  const visible = tracking || current >= 3 ? entries : entries.slice(0, 3);
  return (
    <section className="order-panel order-timeline">
      <h2>{tracking ? statusLabels[order.status] : "Timeline"}</h2>
      <ol>
        {visible.map((entry, index) => {
          const event = order.history.find(
            (event) => event.status === entry.status,
          );
          const done =
            !!event && (index < current || entry.status === "delivered");
          return (
            <li
              key={entry.key}
              className={done ? "done" : index === current ? "current" : ""}
            >
              <span className="timeline-dot">
                {done && <Check size={13} />}
              </span>
              <div>
                <strong>{entry.label}</strong>
                <small>{event ? orderDate(event.createdAt) : "Pending"}</small>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
export function DeliveryAddressLabel({ children }: { children: ReactNode }) {
  return (
    <p className="order-address-label">
      <MapPin size={16} />
      {children}
    </p>
  );
}
