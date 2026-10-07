import { useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useSellerOrder } from "../useSellerResource";
import { nextStatus, stages, statusLabels } from "../orderPresentation";
import { sellerRequest } from "../../api/sellerApi";
import {
  OrderBreadcrumb,
  OrderError,
  OrderHeading,
} from "../components/OrderShared";

export default function SellerOrderStatusPage() {
  const { orderId = "" } = useParams();
  const navigate = useNavigate();
  const state = useSellerOrder(orderId);
  const [selected, setSelected] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const order = state.data;
  const next = order ? nextStatus(order.status) : undefined;
  // A polled update must never allow a stale selection to move the order backwards.
  const choice = selected === next ? selected : next;
  async function update() {
    if (
      !choice ||
      !order ||
      order.status === "pending" ||
      order.status === "rejected"
    )
      return;
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/seller/orders/${orderId}/status`,
        state.token,
        "PATCH",
        { status: choice },
      );
      navigate(`/seller/orders/${orderId}`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update status.",
      );
      state.reload();
    } finally {
      setBusy(false);
    }
  }
  const canUpdate =
    !!order &&
    order.status !== "pending" &&
    order.status !== "rejected" &&
    !!next;
  return (
    <main className="seller-container order-action-page">
      <OrderHeading to={`/seller/orders/${orderId}`}>
        Update Order Status
      </OrderHeading>
      <OrderError error={state.error || error} retry={state.reload} />
      {order ? (
        <>
          <OrderBreadcrumb order={order} label="UPDATE STATUS" />
          <section className="order-panel order-status-panel">
            <h2>Timeline</h2>
            <fieldset className="order-options" disabled={busy || !canUpdate}>
              <legend className="sr-only">Next order status</legend>
              {stages.map((status, index) => {
                const complete = order.history.some(
                  (event) => event.status === status,
                );
                return (
                  <label
                    key={status}
                    className={
                      choice === status || order.status === status
                        ? "selected"
                        : ""
                    }
                  >
                    <input
                      type="radio"
                      name="status"
                      className="sr-only"
                      checked={choice === status}
                      disabled={status !== next || !canUpdate}
                      onChange={() => setSelected(status)}
                    />
                    {complete ? (
                      <CheckCircle2 size={17} fill="#22b162" color="white" />
                    ) : choice === status ? (
                      <CheckCircle2 size={17} color="#22b162" />
                    ) : (
                      <Circle size={17} color="#ddd" />
                    )}
                    {index === 0 ? "Processing" : statusLabels[status]}
                  </label>
                );
              })}
            </fieldset>
            {!canUpdate && (
              <p>
                {order.status === "pending"
                  ? "Accept this order from its details before updating its status."
                  : order.status === "rejected"
                    ? "Rejected orders cannot be updated."
                    : "This order has been delivered."}
              </p>
            )}
          </section>
          <button
            className="seller-button primary order-action-submit"
            disabled={busy || !canUpdate}
            onClick={() => void update()}
          >
            {busy ? "Updating…" : "Update Status"}
          </button>
        </>
      ) : (
        !state.error && <p role="status">Loading order…</p>
      )}
    </main>
  );
}
