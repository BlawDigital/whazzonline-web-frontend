import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import type { SellerOrder } from "../types";
import { useSellerResource } from "../useSellerResource";
import {
  matchesOrder,
  normalizeSellerOrder,
  orderDate,
} from "../orderPresentation";
import {
  OrderError,
  OrderSupport,
  StatusPill,
} from "../components/OrderShared";
import { naira } from "../../api/sellerApi";

export default function SellerOrdersPage() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const state = useSellerResource<{ orders: SellerOrder[] }>("/seller/orders");
  if (params.get("order"))
    return (
      <Navigate
        replace
        to={`/seller/orders/${encodeURIComponent(params.get("order")!)}`}
      />
    );
  const orders = (state.data?.orders || [])
    .map(normalizeSellerOrder)
    .filter((order) => matchesOrder(order, filter, search));
  return (
    <main className="seller-container seller-orders-page">
      <h1>Chats</h1>
      <label className="order-search">
        <Search size={17} />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search chats..."
          aria-label="Search orders by customer or order number"
        />
      </label>
      <div className="order-filters" role="group" aria-label="Order status">
        {["all", "accepted", "rejected", "pending"].map((key) => (
          <button
            key={key}
            aria-pressed={filter === key}
            className={filter === key ? "active" : ""}
            onClick={() => setFilter(key)}
          >
            {key.charAt(0).toUpperCase() + key.slice(1)}
          </button>
        ))}
      </div>
      <OrderError error={state.error} retry={state.reload} />
      {state.loading && !state.data ? (
        <p role="status">Loading orders…</p>
      ) : (
        <section className="order-list" aria-label="Orders">
          {orders.map((order) => (
            <Link
              className="order-list-card"
              key={order.id}
              to={`/seller/orders/${order.id}`}
            >
              <div>
                <span>Order #{order.displayId}</span>
                <strong>{order.customer.name}</strong>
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
            <p className="order-empty">
              {search || filter !== "all"
                ? "No orders match your search."
                : "New customer orders will appear here."}
            </p>
          )}
        </section>
      )}
      <OrderSupport past />
    </main>
  );
}
