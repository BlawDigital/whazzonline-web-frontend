import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useGetCartQuery } from "../../../api/commerce.api";
import { ChatsOrdersTabs } from "../../chat/components/ChatsOrdersTabs";
import { CommerceLayout } from "../../checkout/components/CommerceLayout";
import { formatNaira } from "../../checkout/utils/currency";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";

export default function OrdersPage() {
  const { data, error, isLoading, refetch } = useGetCartQuery(undefined, {
    pollingInterval: 15000,
  });
  const [search, setSearch] = useState("");
  const orders = [
    ...(data?.ongoingOrders ?? []),
    ...(data?.completedOrders ?? []),
  ].filter((order) =>
    `${order.id} ${order.items.map((item) => `${item.name} ${item.vendorName}`).join(" ")}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  return (
    <CommerceLayout>
      <main className="mx-auto w-full max-w-[1600px] px-4 py-8 sm:px-7 lg:px-10">
        <ChatsOrdersTabs active="orders" />
        <input
          type="search"
          aria-label="Search orders"
          placeholder="Search orders..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="mb-8 h-11 w-full max-w-[460px] rounded-full border border-gray-200 bg-gray-50 px-5 text-sm"
        />
        {error && (
          <p role="alert">
            {getApiErrorMessage(error, "Unable to load orders.")}{" "}
            <button className="underline" onClick={() => void refetch()}>
              Try again
            </button>
          </p>
        )}
        {isLoading && <LoadingSkeleton label="Loading orders" />}
        <div className="grid gap-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="rounded-2xl border border-gray-200 p-5 hover:border-green-300"
            >
              <div className="flex justify-between gap-4">
                <strong>Order #{order.id}</strong>
                <span className="text-sm capitalize text-green-700">
                  {order.status.replaceAll("_", " ")}
                </span>
              </div>
              <p className="mt-3 text-sm text-gray-500">
                {order.items.map((item) => item.name).join(", ")}
              </p>
              <p className="mt-4 text-right font-semibold">
                {formatNaira(order.total)}
              </p>
            </Link>
          ))}
        </div>
        {!isLoading && !error && !orders.length && (
          <p className="py-12 text-center text-gray-500">
            {search
              ? "No orders match your search."
              : "Your orders will appear here."}
          </p>
        )}
      </main>
    </CommerceLayout>
  );
}
