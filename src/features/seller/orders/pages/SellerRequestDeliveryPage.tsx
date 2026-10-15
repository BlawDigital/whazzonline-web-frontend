import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
import { useState } from "react";
import { Circle, CircleDot, Truck, Bike } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { DeliveryInfo } from "../types";
import { useSellerResource, useSellerOrder } from "../useSellerResource";
import { naira, sellerRequest } from "../../api/sellerApi";
import {
  OrderBreadcrumb,
  OrderError,
  OrderHeading,
} from "../components/OrderShared";
export default function SellerRequestDeliveryPage() {
  const { orderId = "" } = useParams();
  const navigate = useNavigate();
  const state = useSellerOrder(orderId);
  const delivery = useSellerResource<DeliveryInfo>(
    `/seller/orders/${orderId}/delivery`,
  );
  const [level, setLevel] = useState("standard");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const order = state.data;
  const info = delivery.data;
  const canBook =
    order &&
    info?.available &&
    ["processing", "ready", "out_for_delivery"].includes(order.status) &&
    !info.request;
  async function confirm() {
    if (!canBook) return;
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/seller/orders/${orderId}/delivery-requests`,
        state.token,
        "POST",
        { serviceLevel: level },
      );
      navigate(`/seller/orders/${orderId}/delivery`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to request delivery.",
      );
      delivery.reload();
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] order-action-page pt-[36px] pb-[54px] [color:#202020] text-[14px] [&_button:disabled]:cursor-default [&_button:disabled]:[background:#fff] [&_button:disabled]:[color:#aaa] [&_button:disabled]:[opacity:1] [&_button:disabled]:[border-color:#eaeaea] max-[600px]:pt-[24px] max-[600px]:pb-[36px] [&_.seller-button.primary]:[background:#22b162] [&_.seller-button.primary]:[color:white] [&_.seller-button.primary]:[border:1px_solid_#22b162] [&_.seller-button.secondary]:[background:white] [&_.seller-button.secondary]:[color:#252525] [&_.seller-button.secondary]:[border:1px_solid_#eee]">
      <OrderHeading to={`/seller/orders/${orderId}`}>
        Request Delivery
      </OrderHeading>
      <OrderError
        error={state.error || delivery.error || error}
        retry={() => {
          state.reload();
          delivery.reload();
        }}
      />
      {order && info ? (
        <>
          <OrderBreadcrumb order={order} label="REQUEST DELIVERY" />
          <div className="order-delivery-options w-[66%] max-w-[1020px] [color:#999] leading-[1.5] [&_fieldset]:[margin:20px_0_0] [&_fieldset]:[border:0] [&_fieldset]:p-[0] [&_fieldset]:grid [&_fieldset]:gap-[20px] [&_.order-provider-note]:[margin:20px_0] max-[900px]:w-[100%]">
            <p className="order-assign-copy text-[16px] [margin:0_0_20px]">
              Assign a rider for order #{order.displayId}
            </p>
            <p>
              Note: Shipping is carried out within business hours (9 AM – 4 PM).
              Orders received after 4 PM are processed the next business day.
              All customers are responsible for paying their own delivery fees.
            </p>
            {info.mode === "mock" && (
              <p className="order-provider-note [border-left:3px_solid_#22b162] [padding:8px_12px] mb-[20px] text-[12px] [color:#777] [background:#f3faf6] leading-[1.5]">
                Requests are currently simulated and they do not dispatch a real
                rider or charge a delivery fee for now.
              </p>
            )}
            {info.request ? (
              <section className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-booking [&_p]:[color:#777] [&_p]:text-[13px] [&_p]:mb-[12px] [&_.seller-button]:mt-[8px]">
                <h2>Delivery already requested</h2>
                <p>
                  {info.request.serviceLevel === "priority"
                    ? "Priority Express"
                    : "Standard Delivery"}{" "}
                  · {info.statusLabel}
                </p>
                <Link
                  className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] primary"
                  to={`/seller/orders/${orderId}/delivery`}
                >
                  Track Delivery
                </Link>
              </section>
            ) : (
              <fieldset disabled={busy || !canBook}>
                <legend className="sr-only">Delivery service</legend>
                {info.quotes.map((quote) => (
                  <label
                    key={quote.id}
                    className={`order-delivery-option flex items-center gap-[16px] [padding:24px_20px] [border:1px_solid_#f0f0f0] rounded-[22px] [color:#222] min-h-[100px] cursor-pointer [&_>_svg]:ml-[auto] [&_>_svg]:shrink-0 [&_strong]:block [&_strong]:font-bold [&_small]:block [&_small]:[color:#999] [&_small]:text-[12px] [&_small]:mt-[4px] [&.selected]:[background:#f3faf6] [&.selected]:[border-color:#f3faf6] [&.selected_strong]:[color:#22b162] [&:has(input:focus-visible)]:[outline:2px_solid_#22b162] [&:has(input:focus-visible)]:[outline-offset:2px] max-[600px]:[padding:16px_12px] max-[600px]:gap-[12px] ${level === quote.id ? "selected" : ""}`}
                  >
                    <input
                      className="sr-only"
                      type="radio"
                      name="service"
                      checked={level === quote.id}
                      onChange={() => setLevel(quote.id)}
                    />
                    <span className="delivery-service-icon grid place-items-center w-[50px] h-[50px] [background:#22b162] rounded-[50%] [color:white] shrink-0">
                      {quote.id === "priority" ? (
                        <Bike size={22} />
                      ) : (
                        <Truck size={22} />
                      )}
                    </span>
                    <span>
                      <strong>{quote.name}</strong>
                      <small>
                        {quote.etaLabel}; {naira(quote.price)}
                      </small>
                    </span>
                    {level === quote.id ? (
                      <CircleDot color="#22b162" size={23} />
                    ) : (
                      <Circle color="#ddd" size={23} />
                    )}
                  </label>
                ))}
              </fieldset>
            )}
            {!canBook && !info.request && (
              <p>
                Accept this order before requesting delivery. Rejected and
                delivered orders cannot request a rider.
              </p>
            )}
          </div>
          {!info.request && (
            <button
              className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] primary order-action-submit flex [margin:40px_auto_10px] w-[360px] max-w-[100%] min-h-[56px] text-[16px] justify-center max-[600px]:min-h-[48px] max-[600px]:text-[14px]"
              disabled={!canBook || busy}
              onClick={() => void confirm()}
            >
              {busy ? "Requesting…" : "Confirm Rider Request"}
            </button>
          )}
        </>
      ) : (
        !state.error &&
        !delivery.error && <LoadingSkeleton label="Loading delivery options" />
      )}
    </main>
  );
}
