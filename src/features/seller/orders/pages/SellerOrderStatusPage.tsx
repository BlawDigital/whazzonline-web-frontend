import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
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
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] order-action-page pt-[36px] pb-[54px] [color:#202020] text-[14px] [&_button:disabled]:cursor-default [&_button:disabled]:[background:#fff] [&_button:disabled]:[color:#aaa] [&_button:disabled]:[opacity:1] [&_button:disabled]:[border-color:#eaeaea] max-[600px]:pt-[24px] max-[600px]:pb-[36px] [&_.seller-button.primary]:[background:#22b162] [&_.seller-button.primary]:[color:white] [&_.seller-button.primary]:[border:1px_solid_#22b162] [&_.seller-button.secondary]:[background:white] [&_.seller-button.secondary]:[color:#252525] [&_.seller-button.secondary]:[border:1px_solid_#eee]">
      <OrderHeading to={`/seller/orders/${orderId}`}>
        Update Order Status
      </OrderHeading>
      <OrderError error={state.error || error} retry={state.reload} />
      {order ? (
        <>
          <OrderBreadcrumb order={order} label="UPDATE STATUS" />
          <section className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-status-panel w-[60%] max-w-[920px] p-[22px] [&_.order-options]:w-[390px] [&_.order-options]:max-w-[100%] [&_p]:mt-[20px] [&_p]:[color:#777] max-[900px]:w-[100%]">
            <h2>Timeline</h2>
            <fieldset
              className="order-options [border:0] m-[0] p-[0] grid gap-[8px] [&_label]:flex [&_label]:gap-[12px] [&_label]:items-center [&_label]:[border:1px_solid_#f0f0f0] [&_label]:rounded-[10px] [&_label]:min-h-[44px] [&_label]:[padding:10px_16px] [&_label]:text-[13px] [&_label]:cursor-pointer [&_label.selected]:[background:#f8f8f8] [&_label.selected]:[border-color:#f8f8f8] [&_input]:[accent-color:#22b162] [&_input]:shrink-0 [&_label:has(input:focus-visible)]:[outline:2px_solid_#22b162] [&_label:has(input:focus-visible)]:[outline-offset:2px]"
              disabled={busy || !canUpdate}
            >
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
            className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] primary order-action-submit flex [margin:40px_auto_10px] w-[360px] max-w-[100%] min-h-[56px] text-[16px] justify-center max-[600px]:min-h-[48px] max-[600px]:text-[14px]"
            disabled={busy || !canUpdate}
            onClick={() => void update()}
          >
            {busy ? "Updating…" : "Update Status"}
          </button>
        </>
      ) : (
        !state.error && <LoadingSkeleton label="Loading order" />
      )}
    </main>
  );
}
