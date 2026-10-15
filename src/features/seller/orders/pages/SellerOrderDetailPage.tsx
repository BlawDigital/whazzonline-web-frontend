import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check } from "lucide-react";
import { useSellerOrder } from "../useSellerResource";
import {
  OrderError,
  OrderHeading,
  OrderSupport,
  OrderTimeline,
  StatusPill,
} from "../components/OrderShared";
import { OrderCustomer } from "../components/OrderCustomer";
import { OrderDecisionDialog } from "../components/OrderDecisionDialog";
import { naira, sellerRequest } from "../../api/sellerApi";
import { orderDate, statusLabels } from "../orderPresentation";
import { MediaImage } from "../../../../shared/media/MediaImage";
import { useAppDispatch } from "../../../../app/hooks";
import { messagingApi } from "../../../../api/messaging.api";
export default function SellerOrderDetailPage() {
  const { orderId = "" } = useParams();
  const state = useSellerOrder(orderId);
  const [decision, setDecision] = useState<"accept" | "reject">();
  const [chatBusy, setChatBusy] = useState(false);
  const [chatError, setChatError] = useState("");
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const order = state.data;
  async function chat() {
    setChatBusy(true);
    setChatError("");
    try {
      const result = await sellerRequest<{
        id: string;
      }>(`/seller/orders/${orderId}/conversation`, state.token, "POST");
      dispatch(messagingApi.util.invalidateTags(["Conversations"]));
      navigate(`/chat/${result.id}`);
    } catch (cause) {
      setChatError(
        cause instanceof Error
          ? cause.message
          : "Unable to open customer chat.",
      );
    } finally {
      setChatBusy(false);
    }
  }
  return (
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] seller-order-detail pt-[36px] pb-[54px] [color:#202020] text-[14px] [&_button:disabled]:cursor-default [&_button:disabled]:[background:#fff] [&_button:disabled]:[color:#aaa] [&_button:disabled]:[opacity:1] [&_button:disabled]:[border-color:#eaeaea] max-[600px]:pt-[24px] max-[600px]:pb-[36px] [&_.seller-button.primary]:[background:#22b162] [&_.seller-button.primary]:[color:white] [&_.seller-button.primary]:[border:1px_solid_#22b162] [&_.seller-button.secondary]:[background:white] [&_.seller-button.secondary]:[color:#252525] [&_.seller-button.secondary]:[border:1px_solid_#eee]">
      <OrderHeading>
        Order #{order?.displayId || orderId.slice(0, 8).toUpperCase()}
      </OrderHeading>
      <OrderError error={state.error || chatError} retry={state.reload} />
      {!order ? (
        !state.error && <LoadingSkeleton label="Loading order" />
      ) : (
        <>
          {order.invoiceId && <Link to={`/invoices/${order.invoiceId}`} className="mb-5 inline-flex rounded-full bg-[#21b163] px-5 py-3 text-sm font-semibold text-white">View invoice / Confirm payment</Link>}
          {order.status === "pending" || order.status === "rejected" ? (
            <>
          {order.invoiceId && <Link to={`/invoices/${order.invoiceId}`} className="mb-5 inline-flex rounded-full bg-[#21b163] px-5 py-3 text-sm font-semibold text-white">View invoice / Confirm payment</Link>}
              <section className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-overview flex justify-between gap-[20px] min-h-[122px] mb-[28px] [&_>_div:last-child]:[text-align:right] [&_p]:[color:#999] [&_p]:text-[12px] [&_p]:[margin:14px_0_5px] [&_strong]:text-[18px] [&_strong]:font-bold [&_time]:[color:#999] [&_time]:text-[12px] max-[600px]:p-[14px] max-[600px]:gap-[10px] max-[600px]:[&_strong]:text-[17px] max-[600px]:[&_time]:text-[10px]">
                <div>
                  <StatusPill status={order.status} />
                  <p>Total Order Value</p>
                  <strong>{naira(order.total)}</strong>
                </div>
                <div>
                  <time>{orderDate(order.createdAt)}</time>
                  <p>Payment</p>
                  <span className="order-payment [color:#1488ff] text-[12px]">
                    {order.paymentStatus === "paid" ? "Paid" : "Unverified"} (
                    {order.paymentMethod})
                  </span>
                </div>
              </section>
              <h2 className="order-section-heading font-medium text-[18px] [margin:0_0_16px]">
                Customer Information
              </h2>
              <OrderCustomer full order={order} />
              <section className="order-items mt-[58px] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_24px] max-[600px]:mt-[34px]">
                <h2>Order Items ({order.items.length})</h2>
                {order.items.map((item) => (
                  <Link
                    key={item.id}
                    to={`/seller/products/${item.productId}`}
                    className="order-item-card flex items-center gap-[50px] p-[20px] [border:1px_solid_#eaeaea] [background:#f8f8f8] rounded-[14px] mb-[36px] min-h-[188px] [&_>_div]:w-[170px] [&_>_div]:h-[150px] [&_>_div]:shrink-0 [&_>_div]:rounded-[15px] [&_>_div]:[background:white] [&_>_div]:[border:1px_solid_#f1f1f1] [&_>_div]:grid [&_>_div]:place-items-center [&_>_div]:overflow-hidden [&_img]:h-[100%] [&_img]:w-[100%] [&_img]:object-cover [&_section]:min-w-0 [&_h3]:text-[17px] [&_h3]:font-bold [&_h3]:[text-transform:uppercase] [&_h3]:max-w-[500px] [&_h3]:overflow-hidden [&_h3]:[text-overflow:ellipsis] [&_h3]:whitespace-nowrap [&_p]:text-[12px] [&_p]:[color:#999] [&_p]:[margin:5px_0_22px] [&_strong]:text-[18px] [&_strong]:font-bold max-[900px]:gap-[25px] max-[900px]:[&_h3]:[white-space:normal] max-[600px]:p-[12px] max-[600px]:gap-[16px] max-[600px]:min-h-[140px] max-[600px]:mb-[20px] max-[600px]:[&_>_div]:w-[100px] max-[600px]:[&_>_div]:h-[110px] max-[600px]:[&_h3]:text-[13px] max-[600px]:[&_strong]:text-[16px] max-[600px]:[&_p]:mb-[12px] max-[600px]:[&_p]:text-[11px]"
                  >
                    <div>
                      <MediaImage
                        src={item.imageUrl}
                        kind="product"
                        alt={item.name}
                      />
                    </div>
                    <section>
                      <h3>{item.name}</h3>
                      <p>
                        {item.variant ? `${item.variant} · ` : ""}Qty:{" "}
                        {item.quantity}
                      </p>
                      <strong>{naira(item.unitPrice * item.quantity)}</strong>
                    </section>
                  </Link>
                ))}
              </section>
              <div className="order-decision-actions flex gap-[50px] justify-center [margin:24px_0_0] [&_.seller-button]:min-w-[170px] [&_.seller-button]:rounded-[5px] [&_.seller-button]:[border:1px_solid_#eaeaea] [&_.primary]:[border-color:#22b162] max-[600px]:gap-[16px] max-[600px]:[&_.seller-button]:min-w-0 max-[600px]:[&_.seller-button]:[flex:1] max-[600px]:[&_.seller-button]:text-[13px]">
                <button
                  className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] secondary"
                  disabled={order.status !== "pending"}
                  onClick={() => setDecision("reject")}
                >
                  Reject Order
                </button>
                <button
                  className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] primary"
                  disabled={order.status !== "pending"}
                  onClick={() => setDecision("accept")}
                >
                  Accept Order
                </button>
              </div>
              {order.status === "rejected" && (
                <p
                  className="order-rejected text-center [color:#ed3037] mt-[30px] text-[13px] [&_small]:block [&_small]:[color:#777] [&_small]:mt-[10px]"
                  role="status"
                >
                  Order has been rejected
                  {order.rejectionReason && (
                    <small>{order.rejectionReason}</small>
                  )}
                </p>
              )}
            </>
          ) : (
            <>
          {order.invoiceId && <Link to={`/invoices/${order.invoiceId}`} className="mb-5 inline-flex rounded-full bg-[#21b163] px-5 py-3 text-sm font-semibold text-white">View invoice / Confirm payment</Link>}
              <div className="order-accepted-banner flex items-center gap-[13px] [padding:20px_18px] [background:#f3faf6] rounded-[18px] w-[520px] max-w-[100%] [margin:0_auto_32px] [&_>_span]:grid [&_>_span]:place-items-center [&_>_span]:[background:#22b162] [&_>_span]:rounded-[50%] [&_>_span]:w-[43px] [&_>_span]:h-[43px] [&_>_span]:[color:white] [&_>_span]:shrink-0 [&_strong]:[color:#22b162] [&_strong]:font-bold [&_p]:text-[13px] [&_p]:[color:#999] [&_p]:mt-[3px]">
                <span>
                  <Check size={23} />
                </span>
                <div>
                  <strong>
                    {order.status === "processing"
                      ? "Order Accepted"
                      : statusLabels[order.status]}
                  </strong>
                  <p>
                    {order.status === "processing"
                      ? "Preparing the items for pickup"
                      : order.status === "ready"
                        ? "The items are ready for pickup"
                        : order.status === "delivered"
                          ? "The order has been delivered"
                          : "The order is on its way to the customer"}
                  </p>
                </div>
              </div>
              <div className="order-management-column w-[57%] max-w-[780px] grid gap-[20px] max-[900px]:w-[100%]">
                <OrderCustomer
                  order={order}
                  busy={chatBusy}
                  onChat={() => void chat()}
                />
                <section className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-summary [&_>_div]:flex [&_>_div]:justify-between [&_>_div]:gap-[24px] [&_>_div]:text-[13px] [&_>_div]:leading-[1.7] [&_>_div]:mb-[22px] [&_>_div_a]:[color:#999] [&_strong]:whitespace-nowrap [&_strong]:font-bold [&_h2]:[border-bottom:1px_solid_#f5f5f5] [&_h2]:pb-[16px] [&_footer]:flex [&_footer]:items-center [&_footer]:justify-between [&_footer]:gap-[16px] [&_footer]:[border-top:1px_solid_#f5f5f5] [&_footer]:pt-[14px] [&_footer]:mt-[28px] [&_footer_strong]:text-[18px] [&_footer_strong]:[color:#22b162] max-[600px]:[&_>_div]:gap-[12px]">
                  <h2>Order Summary</h2>
                  {order.items.map((item) => (
                    <div key={item.id}>
                      <Link to={`/seller/products/${item.productId}`}>
                        {item.quantity}X {item.name}
                        {item.variant && ` (${item.variant})`}
                      </Link>
                      <strong>{naira(item.unitPrice * item.quantity)}</strong>
                    </div>
                  ))}
                  <footer>
                    <span>Total</span>
                    <strong>{naira(order.total)}</strong>
                  </footer>
                </section>
                <OrderTimeline order={order} />
              </div>
              <div className="order-management-actions grid gap-[13px] justify-center mt-[32px] [&_.seller-button]:w-[290px] [&_.seller-button]:max-w-[100%] [&_.seller-button]:min-h-[46px] [&_.secondary]:[border:1px_solid_#f0f0f0] [&_.secondary]:[background:white]">
                <Link
                  className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] primary"
                  to={`/seller/orders/${order.id}/delivery`}
                >
                  Track Delivery
                </Link>
                {order.status !== "delivered" && (
                  <>
          {order.invoiceId && <Link to={`/invoices/${order.invoiceId}`} className="mb-5 inline-flex rounded-full bg-[#21b163] px-5 py-3 text-sm font-semibold text-white">View invoice / Confirm payment</Link>}
                    <Link
                      className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] secondary"
                      to={`/seller/orders/${order.id}/request-delivery`}
                    >
                      {order.deliveryRequest
                        ? "View Delivery Request"
                        : "Request Delivery"}
                    </Link>
                    <Link
                      className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] secondary"
                      to={`/seller/orders/${order.id}/status`}
                    >
                      Update Status
                    </Link>
                  </>
                )}
              </div>
              <OrderSupport orderId={order.id} />
            </>
          )}
          {order.issues.length > 0 && (
            <section className="order-existing-issues mt-[36px] [&_h2]:text-[17px] [&_h2]:font-medium [&_h2]:mb-[12px] [&_article]:[border:1px_solid_#eee] [&_article]:rounded-[12px] [&_article]:p-[16px] [&_article]:[margin:10px_0] [&_span]:ml-[20px] [&_span]:[color:#999] [&_p]:mt-[8px] [&_p]:[color:#777]">
              <h2>Reported Issues</h2>
              {order.issues.map((issue) => (
                <article key={issue.id}>
                  <strong>{issue.type}</strong>
                  <span>{issue.status}</span>
                  <p>{issue.description}</p>
                </article>
              ))}
            </section>
          )}
          {decision && (
            <OrderDecisionDialog
              key={decision}
              decision={decision}
              order={order}
              token={state.token}
              onSaved={state.reload}
              onClose={() => {
                setDecision(undefined);
                state.reload();
              }}
            />
          )}
        </>
      )}
    </main>
  );
}

