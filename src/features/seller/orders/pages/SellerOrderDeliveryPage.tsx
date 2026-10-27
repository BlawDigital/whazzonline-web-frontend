import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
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
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] order-action-page pt-[36px] pb-[54px] [color:#202020] text-[14px] [&_button:disabled]:cursor-default [&_button:disabled]:[background:#fff] [&_button:disabled]:[color:#aaa] [&_button:disabled]:[opacity:1] [&_button:disabled]:[border-color:#eaeaea] max-[600px]:pt-[24px] max-[600px]:pb-[36px] [&_.seller-button.primary]:[background:#22b162] [&_.seller-button.primary]:[color:white] [&_.seller-button.primary]:[border:1px_solid_#22b162] [&_.seller-button.secondary]:[background:white] [&_.seller-button.secondary]:[color:#252525] [&_.seller-button.secondary]:[border:1px_solid_#eee]">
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
            <p className="order-provider-note [border-left:3px_solid_#22b162] [padding:8px_12px] mb-[20px] text-[12px] [color:#777] [background:#f3faf6] leading-[1.5]">
              This map shows the delivery destination. Live courier location and
              arrival estimates are not currently available.
            </p>
          )}
          <h2 className="order-location-title font-normal text-[14px] [margin:0_0_16px]">
            Location
          </h2>
          <OrderDeliveryMap
            latitude={order.latitude}
            longitude={order.longitude}
            address={order.deliveryAddress}
          />
          <DeliveryAddressLabel>{order.deliveryAddress}</DeliveryAddressLabel>
          <div className="order-management-column w-[57%] max-w-[780px] grid gap-[20px] max-[900px]:w-[100%]">
            <OrderTimeline order={order} tracking />
            {info.request ? (
              <section className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-booking [&_p]:[color:#777] [&_p]:text-[13px] [&_p]:mb-[12px] [&_.seller-button]:mt-[8px]">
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
              <section className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-booking [&_p]:[color:#777] [&_p]:text-[13px] [&_p]:mb-[12px] [&_.seller-button]:mt-[8px]">
                <p>Delivery has not been requested for this order.</p>
                {!["pending", "rejected", "delivered"].includes(
                  order.status,
                ) && (
                  <Link
                    className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] primary"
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
        !delivery.error && <LoadingSkeleton label="Loading delivery" />
      )}
    </main>
  );
}
