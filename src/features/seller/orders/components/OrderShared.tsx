import { AlertCircle, ChevronLeft, Check, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import type { OrderStatus, SellerOrder } from "../types";
import { orderDate, stages, statusLabels } from "../orderPresentation";

export function OrderHeading({
  children,
  to = "/seller/orders",
}: {
  children: ReactNode;
  to?: string;
}) {
  return (
    <h1 className="order-heading text-[28px] font-semibold leading-[1.4] [margin:0_0_32px] flex items-center gap-[8px] [&_a]:inline-flex [&_a]:items-center [&_a]:shrink-0 max-[600px]:text-[23px] max-[600px]:mb-[24px]">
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
    <p className="order-breadcrumb flex gap-[12px] text-[14px] [color:#777] [margin:38px_0_46px] [&_a]:[color:#22b162] max-[600px]:[margin:24px_0_30px] max-[600px]:text-[12px] max-[600px]:gap-[8px] max-[600px]:flex-wrap">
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
    <p
      role="alert"
      className="order-error [padding:12px_16px] [background:#fff3f2] [color:#b6282c] rounded-[10px] [margin:16px_0] [&_button]:underline"
    >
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
    <aside className="order-support w-[660px] max-w-[100%] [margin:50px_auto_0] rounded-[18px] [background:#f8f8f8] [padding:16px_18px_12px] [&_h2]:flex [&_h2]:gap-[8px] [&_h2]:items-center [&_h2]:text-[18px] [&_h2]:font-medium [&_h2]:[margin:0_0_5px] [&_h2_svg]:shrink-0 [&_p]:text-[13px] [&_p]:[color:#999] [&_p]:leading-[1.5] [&_p]:[margin:0_0_20px] [&_.seller-button]:flex [&_.seller-button]:w-[285px] [&_.seller-button]:max-w-[100%] [&_.seller-button]:m-[auto] [&_.seller-button]:[background:white] [&_.seller-button]:[border:1px_solid_#f1f1f1] [&_.seller-button]:[box-shadow:0_1px_2px_#00000006] max-[600px]:mt-[34px] max-[600px]:[&_h2]:text-[16px]">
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
        className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] secondary"
        to={orderId ? `/seller/orders/${orderId}/report` : "/seller/support"}
      >
        {past ? "Contact Support" : "Report Dispute"}
      </Link>
    </aside>
  );
}
export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span
      className={`order-status [align-self:start] inline-flex items-center justify-center [padding:5px_20px] [background:#f3f3f3] rounded-[999px] [color:#444] text-[13px] whitespace-nowrap [&.processing]:[background:#f3faf6] [&.processing]:[color:#22b162] [&.ready]:[background:#f3faf6] [&.ready]:[color:#22b162] [&.out_for_delivery]:[background:#f3faf6] [&.out_for_delivery]:[color:#22b162] [&.delivered]:[background:#f3faf6] [&.delivered]:[color:#22b162] [&.rejected]:[background:#fff9f5] [&.rejected]:[color:#ff8824] max-[600px]:[padding:5px_10px] max-[600px]:text-[11px] ${status}`}
    >
      {statusLabels[status]}
    </span>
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
    <section className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-timeline [&_ol]:[list-style:none] [&_ol]:p-[0] [&_ol]:[margin:0_0_10px] [&_li]:relative [&_li]:flex [&_li]:gap-[20px] [&_li]:min-h-[50px] [&_li]:[color:#999] [&_li:not(:last-child)::before]:[content:''] [&_li:not(:last-child)::before]:absolute [&_li:not(:last-child)::before]:left-[10px] [&_li:not(:last-child)::before]:top-[18px] [&_li:not(:last-child)::before]:bottom-[-3px] [&_li:not(:last-child)::before]:w-[1px] [&_li:not(:last-child)::before]:[background:#eee] [&_li.done::before]:[background:#22b162] [&_strong]:text-[12px] [&_strong]:font-medium [&_.done_strong]:font-bold [&_.done_strong]:[color:#222] [&_.current_strong]:font-bold [&_.current_strong]:[color:#22b162] [&_small]:block [&_small]:text-[10px] [&_small]:mt-[3px] [&_small]:[color:#999]">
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
              className={
                done
                  ? "done [&_.timeline-dot]:[background:#22b162] [&_.timeline-dot]:[border-color:#22b162] [&_.timeline-dot]:[color:white]"
                  : index === current
                    ? "current [&_.timeline-dot]:[border:1.5px_solid_#22b162] [&_.timeline-dot::after]:[content:''] [&_.timeline-dot::after]:w-[9px] [&_.timeline-dot::after]:h-[9px] [&_.timeline-dot::after]:rounded-[50%] [&_.timeline-dot::after]:[background:#22b162]"
                    : ""
              }
            >
              <span className="timeline-dot relative z-[1] grid place-items-center w-[21px] h-[21px] [border:1px_solid_#ddd] rounded-[50%] shrink-0 [background:white]">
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
    <p className="order-address-label flex items-center gap-[5px] text-[12px] [color:#999] [margin:16px_0_36px]">
      <MapPin size={16} />
      {children}
    </p>
  );
}
