import { useState } from "react";
import { Link } from "react-router-dom";
import { useGetCartQuery } from "../../../api/commerce.api";
import { CommerceLayout } from "../../checkout/components/CommerceLayout";
import { formatNaira } from "../../checkout/utils/currency";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { MediaImage } from "../../../shared/media/MediaImage";
import { OrdersNavigation } from "../components/OrdersNavigation";
import { OrdersToolbar } from "../components/OrdersToolbar";
import { ReorderButton } from "../components/ReorderButton";
import {
  purchaseStatus,
  purchaseLabels,
  purchaseColors,
  orderWithinDays,
  downloadOrdersCsv,
} from "../orderPresentation";
export default function OrdersPage() {
  const { data, error, isLoading, refetch } = useGetCartQuery(undefined, {
    pollingInterval: 15000,
  });
  const [search, setSearch] = useState("");
  const [days, setDays] = useState("30");
  const [status, setStatus] = useState("all");
  const orders = [
    ...(data?.ongoingOrders ?? []),
    ...(data?.completedOrders ?? []),
  ]
    .filter(
      (order) =>
        (status === "all" || status === purchaseStatus(order.status)) &&
        orderWithinDays(order.createdAt, days) &&
        `${order.id} ${order.items.map((item) => `${item.name} ${item.vendorName}`).join(" ")}`
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    )
    .sort(
      (a, b) => Date.parse(b.createdAt || "") - Date.parse(a.createdAt || ""),
    );
  return (
    <CommerceLayout>
      <main className="mx-auto w-[88.4%] max-w-[1440px] py-8 pb-24 max-sm:w-[92%]">
        <OrdersNavigation />
        <OrdersToolbar
          search={search}
          onSearch={setSearch}
          days={days}
          onDays={setDays}
          status={status}
          onStatus={setStatus}
          statuses={["new", "ongoing", "completed", "rejected"].map(
            (value) => ({
              value,
              label: purchaseLabels[value as keyof typeof purchaseLabels],
            }),
          )}
          exportDisabled={!orders.length}
          onExport={() =>
            downloadOrdersCsv([
              ["Order", "Created", "Products", "Status", "Total (NGN)"],
              ...orders.map((order) => [
                order.id,
                order.createdAt || "",
                order.items.map((i) => i.name).join("; "),
                purchaseLabels[purchaseStatus(order.status)],
                order.total,
              ]),
            ])
          }
        />
        {error && (
          <p role="alert" className="mb-5 text-red-600">
            {getApiErrorMessage(error, "Unable to load orders.")}{" "}
            <button className="underline" onClick={() => void refetch()}>
              Try again
            </button>
          </p>
        )}
        {isLoading && <LoadingSkeleton label="Loading purchases" />}
        <section aria-label="My Purchases" className="grid gap-3">
          {orders.map((order) => {
            const state = purchaseStatus(order.status);
            return (
              <article
                key={order.id}
                className="grid grid-cols-[90px_minmax(0,1fr)] gap-4 rounded-2xl border border-gray-200 p-4 sm:grid-cols-[175px_minmax(0,1fr)_auto] sm:gap-8 sm:p-5"
              >
                <Link
                  to={`/orders/${order.id}`}
                  aria-label={`View order ${order.id}`}
                  className="flex h-28 overflow-hidden rounded-lg bg-gray-50 sm:h-36"
                >
                  {order.items.slice(0, 2).map((item) => (
                    <MediaImage
                      key={item.id}
                      kind="product"
                      src={item.imageUri}
                      alt={item.name}
                      className={`${order.items.length > 1 ? "w-1/2" : "w-full"} h-full object-cover`}
                    />
                  ))}
                </Link>
                <div className="min-w-0">
                  <Link
                    to={`/orders/${order.id}`}
                    className="block truncate text-sm font-bold uppercase sm:text-base"
                  >
                    {order.items.map((i) => i.name).join(", ")}
                  </Link>
                  <p className="mt-1 text-xs text-gray-500">
                    Store:{" "}
                    {[...new Set(order.items.map((i) => i.vendorName))].join(
                      ", ",
                    )}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
                    Items
                  </p>
                  <span
                    className={`my-3 inline-block rounded-full px-2 py-0.5 text-xs ${purchaseColors[state]}`}
                  >
                    {purchaseLabels[state]}
                  </span>
                  <div className="flex flex-wrap items-start gap-3">
                    <ReorderButton order={order} />
                    <Link
                      to={`/orders/${order.id}`}
                      className="rounded-full bg-gray-50 px-7 py-2 text-sm"
                    >
                      View
                    </Link>
                  </div>
                </div>
                <strong className="col-start-2 text-sm sm:col-auto sm:text-base">
                  {formatNaira(order.total)}
                </strong>
              </article>
            );
          })}
        </section>
        {!isLoading && !error && !orders.length && (
          <p className="py-14 text-center text-gray-500">
            No purchases match these filters.
          </p>
        )}
        <aside className="mx-auto mt-12 max-w-[660px] rounded-2xl bg-gray-50 p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-orange-400 text-white">
              !
            </span>
            Issue with a past order?
          </h2>
          <p className="mt-2 text-xs leading-5 text-gray-500">
            If you need to review a dispute or request a refund for an older
            transaction, please contact support.
          </p>
          <Link
            to="/support"
            className="mx-auto mt-5 block max-w-[285px] rounded-full border border-gray-100 bg-white px-5 py-3 text-center text-sm"
          >
            Contact Support
          </Link>
        </aside>
      </main>
    </CommerceLayout>
  );
}
