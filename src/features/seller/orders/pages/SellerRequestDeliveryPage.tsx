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
    <main className="seller-container order-action-page">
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
          <div className="order-delivery-options">
            <p className="order-assign-copy">
              Assign a rider for order #{order.displayId}
            </p>
            <p>
              Note: Shipping is carried out within business hours (9 AM – 4 PM).
              Orders received after 4 PM are processed the next business day.
              All customers are responsible for paying their own delivery fees.
            </p>
            {info.mode === "mock" && (
              <p className="order-provider-note">
                Requests are currently simulated and they do not dispatch a real
                rider or charge a delivery fee for now.
              </p>
            )}
            {info.request ? (
              <section className="order-panel order-booking">
                <h2>Delivery already requested</h2>
                <p>
                  {info.request.serviceLevel === "priority"
                    ? "Priority Express"
                    : "Standard Delivery"}{" "}
                  · {info.statusLabel}
                </p>
                <Link
                  className="seller-button primary"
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
                    className={`order-delivery-option ${level === quote.id ? "selected" : ""}`}
                  >
                    <input
                      className="sr-only"
                      type="radio"
                      name="service"
                      checked={level === quote.id}
                      onChange={() => setLevel(quote.id)}
                    />
                    <span className="delivery-service-icon">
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
              className="seller-button primary order-action-submit"
              disabled={!canBook || busy}
              onClick={() => void confirm()}
            >
              {busy ? "Requesting…" : "Confirm Rider Request"}
            </button>
          )}
        </>
      ) : (
        !state.error &&
        !delivery.error && <p role="status">Loading delivery options…</p>
      )}
    </main>
  );
}
