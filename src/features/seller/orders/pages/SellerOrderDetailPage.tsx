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
      const result = await sellerRequest<{ id: string }>(
        `/seller/orders/${orderId}/conversation`,
        state.token,
        "POST",
      );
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
    <main className="seller-container seller-order-detail">
      <OrderHeading>
        Order #{order?.displayId || orderId.slice(0, 8).toUpperCase()}
      </OrderHeading>
      <OrderError error={state.error || chatError} retry={state.reload} />
      {!order ? (
        !state.error && <p role="status">Loading order…</p>
      ) : (
        <>
          {order.status === "pending" || order.status === "rejected" ? (
            <>
              <section className="order-panel order-overview">
                <div>
                  <StatusPill status={order.status} />
                  <p>Total Order Value</p>
                  <strong>{naira(order.total)}</strong>
                </div>
                <div>
                  <time>{orderDate(order.createdAt)}</time>
                  <p>Payment</p>
                  <span className="order-payment">
                    {order.paymentStatus === "paid" ? "Paid" : "Unverified"} (
                    {order.paymentMethod})
                  </span>
                </div>
              </section>
              <h2 className="order-section-heading">Customer Information</h2>
              <OrderCustomer full order={order} />
              <section className="order-items">
                <h2>Order Items ({order.items.length})</h2>
                {order.items.map((item) => (
                  <Link
                    key={item.id}
                    to={`/seller/products/${item.productId}`}
                    className="order-item-card"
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
              <div className="order-decision-actions">
                <button
                  className="seller-button secondary"
                  disabled={order.status !== "pending"}
                  onClick={() => setDecision("reject")}
                >
                  Reject Order
                </button>
                <button
                  className="seller-button primary"
                  disabled={order.status !== "pending"}
                  onClick={() => setDecision("accept")}
                >
                  Accept Order
                </button>
              </div>
              {order.status === "rejected" && (
                <p className="order-rejected" role="status">
                  Order has been rejected
                  {order.rejectionReason && (
                    <small>{order.rejectionReason}</small>
                  )}
                </p>
              )}
            </>
          ) : (
            <>
              <div className="order-accepted-banner">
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
              <div className="order-management-column">
                <OrderCustomer
                  order={order}
                  busy={chatBusy}
                  onChat={() => void chat()}
                />
                <section className="order-panel order-summary">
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
              <div className="order-management-actions">
                <Link
                  className="seller-button primary"
                  to={`/seller/orders/${order.id}/delivery`}
                >
                  Track Delivery
                </Link>
                {order.status !== "delivered" && (
                  <>
                    <Link
                      className="seller-button secondary"
                      to={`/seller/orders/${order.id}/request-delivery`}
                    >
                      {order.deliveryRequest
                        ? "View Delivery Request"
                        : "Request Delivery"}
                    </Link>
                    <Link
                      className="seller-button secondary"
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
            <section className="order-existing-issues">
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
