import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import type { SellerOrder } from "../types";
import { useSellerResource } from "../useSellerResource";
import {
  matchesOrder,
  itemsSummary,
  normalizeSellerOrder,
  orderDate,
  statusLabels,
} from "../orderPresentation";
import {
  OrderError,
  OrderSupport,
  StatusPill,
} from "../components/OrderShared";
import { naira } from "../../api/sellerApi";
import { OrdersNavigation } from "../../../orders/components/OrdersNavigation";
import { OrdersToolbar } from "../../../orders/components/OrdersToolbar";
import {
  downloadOrdersCsv,
  orderWithinDays,
} from "../../../orders/orderPresentation";
export default function SellerOrdersPage() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [days, setDays] = useState("30");
  const state = useSellerResource<{
    orders: SellerOrder[];
  }>("/seller/orders");
  if (params.get("order"))
    return (
      <Navigate
        replace
        to={`/seller/orders/${encodeURIComponent(params.get("order")!)}`}
      />
    );
  const orders = (state.data?.orders || [])
    .map(normalizeSellerOrder)
    .filter(
      (order) =>
        matchesOrder(order, filter, search) &&
        orderWithinDays(order.createdAt, days),
    );
  return (
    <main className="seller-container max-w-360 w-[88.4%] m-[auto] max-[800px]:w-[92%] seller-orders-page pt-[36px] pb-[54px] [color:#202020] text-[14px] [&_h1]:text-[28px] [&_h1]:font-bold [&_h1]:leading-[1.4] [&_h1]:[margin:0_0_32px] max-[600px]:pt-[24px] max-[600px]:pb-[36px] max-[600px]:[&_h1]:text-[23px] max-[600px]:[&_h1]:mb-[24px] [&_.seller-button.primary]:[background:#22b162] [&_.seller-button.primary]:[color:white] [&_.seller-button.primary]:[border:1px_solid_#22b162] [&_.seller-button.secondary]:[background:white] [&_.seller-button.secondary]:[color:#252525] [&_.seller-button.secondary]:[border:1px_solid_#eee]">
      <OrdersNavigation sales />
      <OrdersToolbar
        search={search}
        onSearch={setSearch}
        days={days}
        onDays={setDays}
        status={filter}
        onStatus={setFilter}
        statuses={[
          { value: "pending", label: "Pending Fulfillment" },
          { value: "accepted", label: "Accepted" },
          { value: "rejected", label: "Rejected" },
        ]}
        exportDisabled={!orders.length}
        onExport={() =>
          downloadOrdersCsv([
            ["Order", "Customer", "Date", "Items", "Status", "Total (NGN)"],
            ...orders.map((order) => [
              order.displayId,
              order.customer.name,
              orderDate(order.createdAt),
              order.items
                .map(
                  (item) =>
                    `${item.quantity} x ${item.name}${item.variant ? ` (${item.variant})` : ""}`,
                )
                .join("; "),
              statusLabels[order.status] ?? order.status,
              order.total,
            ]),
          ])
        }
      />

      <OrderError error={state.error} retry={state.reload} />
      {state.loading && !state.data ? (
        <LoadingSkeleton label="Loading orders" />
      ) : (
        <section className="order-list grid gap-[14px]" aria-label="Orders">
          {orders.map((order) => (
            <Link
              className="order-list-card grid [grid-template-columns:minmax(0,_1fr)_auto] [padding:12px_16px_16px] [border:1px_solid_#f0f0f0] rounded-[18px] [box-shadow:0_1px_2px_#00000003] [&:hover]:[border-color:#22b162] [&_>_div_>_span]:block [&_>_div_>_span]:[color:#999] [&_>_div_>_span]:text-[13px] [&_>_div_>_span]:mb-[4px] [&_>_div_>_strong]:text-[15px] [&_>_div_>_strong]:font-bold [&_>_div_>_strong]:[overflow-wrap:anywhere] [&_footer]:[grid-column:1/-1] [&_footer]:mt-[12px] [&_footer]:[border-top:1px_solid_#f4f4f4] [&_footer]:pt-[12px] [&_footer]:flex [&_footer]:justify-between [&_footer]:gap-[16px] [&_time]:[color:#999] [&_time]:text-[12px] [&_footer_strong]:text-[15px] [&_footer_strong]:font-bold max-[600px]:p-[12px] max-[600px]:text-[12px] max-[600px]:[&_footer]:items-center max-[600px]:[&_footer_strong]:text-[14px] max-[600px]:[&_time]:text-[10px]"
              key={order.id}
              to={`/seller/orders/${order.id}`}
            >
              <div>
                <span>Order #{order.displayId}</span>
                <strong>{order.customer.name}</strong>
                <small className="mt-1 block text-[12px] text-[#777]">
                  {itemsSummary(order)}
                </small>
              </div>
              <StatusPill status={order.status} />
              <footer>
                <time dateTime={order.createdAt}>
                  {orderDate(order.createdAt)}
                </time>
                <strong>{naira(order.total)}</strong>
              </footer>
            </Link>
          ))}
          {!orders.length && !state.error && (
            <p className="order-empty [padding:65px_0] text-center [color:#999]">
              {search || filter !== "all"
                ? "No orders match your search."
                : "New customer orders will appear here."}
            </p>
          )}
        </section>
      )}
      <OrderSupport past />
      <div className="mt-10 text-center">
        <Link
          to="/seller/orders/create"
          className="inline-flex min-h-12 w-full max-w-xs items-center justify-center rounded-full bg-[#22b162] px-6 text-sm font-medium text-white"
        >
          Create Order
        </Link>
      </div>
    </main>
  );
}
