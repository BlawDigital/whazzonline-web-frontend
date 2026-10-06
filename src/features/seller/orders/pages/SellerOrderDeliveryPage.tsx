import { Link, useParams } from "react-router-dom";
import type { DeliveryInfo } from "../types";
import { useSellerResource, useSellerOrder } from "../useSellerResource";
import {
  DeliveryAddressLabel,
  OrderBreadcrumb,
  OrderError,
  OrderHeading,
  OrderSupport,
  OrderTimeline,
} from "../components/OrderShared";
import { OrderDeliveryMap } from "../components/OrderDeliveryMap";

export default function SellerOrderDeliveryPage() {
  const { orderId = "" } = useParams();
  const state = useSellerOrder(orderId);
  const delivery = useSellerResource<DeliveryInfo>(
    `/seller/orders/${orderId}/delivery`,
  );
  const order = state.data;
  const info = delivery.data;
  return (
    <main className="seller-container order-action-page">
      <OrderHeading to={`/seller/orders/${orderId}`}>
        Track Delivery
      </OrderHeading>
      <OrderError
        error={state.error || delivery.error}
        retry={() => {
          state.reload();
          delivery.reload();
        }}
      />
      {order && info ? (
        <>
          <OrderBreadcrumb order={order} label="TRACK DELIVERY" />
          {info.mode === "mock" && (
            <p className="order-provider-note">
              This map shows the delivery destination. Live courier location and
              arrival estimates are not currently available.
            </p>
          )}
          <h2 className="order-location-title">Location</h2>
          <OrderDeliveryMap
            latitude={order.latitude}
            longitude={order.longitude}
            address={order.deliveryAddress}
          />
          <DeliveryAddressLabel>{order.deliveryAddress}</DeliveryAddressLabel>
          <div className="order-management-column">
            <OrderTimeline order={order} tracking />
            {info.request ? (
              <section className="order-panel order-booking">
                <h2>Delivery Request</h2>
                <p>
                  {info.request.serviceLevel === "priority"
                    ? "Priority Express"
                    : "Standard Delivery"}{" "}
                  · {info.statusLabel}
                </p>
                <p>Tracking reference: {info.request.trackingCode}</p>
                {info.updatedAt && (
                  <p>Updated {new Date(info.updatedAt).toLocaleString()}</p>
                )}
              </section>
            ) : (
              <section className="order-panel order-booking">
                <p>Delivery has not been requested for this order.</p>
                {!["pending", "rejected", "delivered"].includes(
                  order.status,
                ) && (
                  <Link
                    className="seller-button primary"
                    to={`/seller/orders/${orderId}/request-delivery`}
                  >
                    Request Delivery
                  </Link>
                )}
              </section>
            )}
          </div>
          <OrderSupport orderId={order.id} />
        </>
      ) : (
        !state.error &&
        !delivery.error && <p role="status">Loading delivery…</p>
      )}
    </main>
  );
}
