import type { CartItem } from "../../../context/CartContext";
import { cartProductKey } from "../../../shared/products/productOptions";
import { PackageOpen, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../../store/store";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useGetCartQuery } from "../../../api/commerce.api";
import { useCart } from "../../../context/CartContext";
import { useMarketplaceCatalog } from "../../../hooks/useMarketplaceCatalog";
import { CartItemCard } from "../components/CartItemCard";
import { CartTabs } from "../components/CartTabs";
import { CommerceLayout } from "../components/CommerceLayout";
import { OrderSummaryCard } from "../components/OrderSummaryCard";
import type { CartTab, OrderPreview } from "../types/checkout";
import { formatNaira } from "../utils/currency";
import { toOrderPreview } from "../../orders/useOrderPreview";
import { MediaImage } from "../../../shared/media/MediaImage";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { useCartQuote } from "../hooks/useCartQuote";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
function quotedItemTotal(
  lines: { productId: string; unitPrice: number; quantity: number }[],
  items: CartItem[],
  item: CartItem,
) {
  const total = lines
    .filter((line) => line.productId === item.product.id)
    .reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const quantity = items
    .filter((other) => other.product.id === item.product.id)
    .reduce((sum, other) => sum + other.quantity, 0);
  return quantity ? (total * item.quantity) / quantity : 0;
}
function OrderCard({
  order,
  completed,
  onReorder,
  onView,
}: {
  order: OrderPreview;
  completed?: boolean;
  onReorder?: () => void;
  onView?: () => void;
}) {
  return (
    <article className="rounded-xl border border-[#e7e7e7] bg-white p-4 sm:p-6">
      {!completed ? (
        <div className="mb-4 flex items-center justify-between border-b border-[#ededed] pb-3 text-xs font-semibold">
          <span>Order</span>
          <span>ID {order.id}</span>
        </div>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-[135px_1fr_auto] sm:items-center">
        <div className="flex h-32 items-center justify-center rounded-lg bg-[#fafafa]">
          <MediaImage
            src={order.image}
            kind="product"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold uppercase">
            {order.name}
          </h2>
          <p className="mt-1 text-xs text-[#858585]">{order.itemCount} items</p>
          <p className="mt-3 text-[11px] text-[#555]">
            Delivery to {order.deliveryAddress}
          </p>
          {completed ? (
            <p className="mt-3 text-xs font-medium text-[#20ad65]">Delivered</p>
          ) : null}
          {completed ? (
            <div className="mt-4 flex gap-3">
              {onReorder ? (
                <button
                  type="button"
                  onClick={onReorder}
                  className="h-9 rounded-full bg-[#20ad65] px-6 text-xs font-medium text-white"
                >
                  Re-order
                </button>
              ) : null}
              <button
                type="button"
                onClick={onView}
                className="h-9 rounded-full bg-[#f6f6f6] px-6 text-xs font-medium"
              >
                View
              </button>
            </div>
          ) : null}
        </div>
        <p className="text-base font-semibold sm:self-start">
          {formatNaira(order.total)}
        </p>
      </div>
    </article>
  );
}
export default function CartPage() {
  const quote = useCartQuote();
  const token = useSelector((state: RootState) => state.auth.accessToken);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const [tab, setTab] = useState<CartTab>(
    requestedTab === "ongoing" || requestedTab === "completed"
      ? requestedTab
      : "new",
  );
  const {
    items,
    checkoutSelection,
    setCheckoutSelection,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
  } = useCart();
  const selectedItems = items.filter(
    (item) =>
      !checkoutSelection ||
      checkoutSelection.includes(cartProductKey(item.product)),
  );
  const itemCount = selectedItems.reduce((sum, item) => sum + item.quantity, 0),
    subtotal = selectedItems.reduce(
      (sum, item) => sum + item.quantity * item.product.price,
      0,
    );
  const recommendations = useRef<HTMLDivElement>(null);
  const {
    products,
    vendors,
    loading: catalogLoading,
    error: catalogError,
  } = useMarketplaceCatalog();
  const unavailableItems =
    !catalogLoading && !catalogError
      ? items.filter(
          ({ product }) =>
            !products.some(
              (current) =>
                current.id === product.id &&
                current.vendorId === product.vendorId,
            ),
        )
      : [];
  const {
    data: serverCart,
    isLoading: ordersLoading,
    error: ordersError,
  } = useGetCartQuery(undefined, { skip: !token });
  const ongoing = (token ? serverCart?.ongoingOrders || [] : []).map(
    toOrderPreview,
  );
  const completed = (token ? serverCart?.completedOrders || [] : []).map(
    toOrderPreview,
  );
  return (
    <CommerceLayout>
      <main className="commerce-design">
        {token && ordersError ? (
          <p role="alert" className="text-sm text-red-600">
            We could not load your saved cart and orders.
          </p>
        ) : null}
        <h1 className="text-2xl font-semibold sm:text-3xl">Cart</h1>
        <div className={tab === "new" && !requestedTab ? "hidden" : "mt-8"}>
          <CartTabs
            active={tab}
            counts={{
              new: items.length,
              ongoing: ongoing.length,
              completed: completed.length,
            }}
            onChange={setTab}
          />
        </div>

        {tab === "new" && (
          <div className="mb-7 mt-10 flex items-center justify-between">
            <label className="flex items-center gap-3 text-sm text-gray-500">
              <input
                type="checkbox"
                aria-label="Select all cart items"
                className="h-4 w-4 accent-[#22b162]"
                checked={
                  !!items.length && selectedItems.length === items.length
                }
                onChange={(event) =>
                  setCheckoutSelection(event.target.checked ? null : [])
                }
              />
              Select All
            </label>
            <button
              disabled={!selectedItems.length}
              onClick={() => {
                selectedItems.forEach((item) =>
                  removeFromCart(cartProductKey(item.product)),
                );
                setCheckoutSelection(null);
              }}
              className="rounded-lg bg-[#22b162] px-5 py-2.5 text-xs text-white disabled:opacity-40"
            >
              Delete All
            </button>
          </div>
        )}

        {tab === "new" ? (
          <div className="commerce-columns mt-6">
            <section className="space-y-5">
              {unavailableItems.length ? (
                <p
                  role="alert"
                  className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
                >
                  {unavailableItems.length} item(s) are no longer listed. Remove
                  them before checkout and choose products from the current
                  marketplace.
                </p>
              ) : null}
              {catalogError ? (
                <p role="alert" className="text-sm text-red-600">
                  We could not verify current products. Checkout will be
                  available when the marketplace reconnects.
                </p>
              ) : null}
              {token &&
                items.length > 0 &&
                !quote.currentData &&
                !quote.error && (
                  <p role="status" className="text-sm text-gray-500">
                    Checking current prices and offers…
                  </p>
                )}
              {quote.error && (
                <p role="alert" className="text-sm text-red-600">
                  {getApiErrorMessage(
                    quote.error,
                    "We could not check current offers. Please retry before checkout.",
                  )}{" "}
                  <button
                    className="underline"
                    onClick={() => void quote.refetch()}
                  >
                    Retry prices
                  </button>
                </p>
              )}
              {items.length ? (
                items.map((item) => (
                  <div
                    key={cartProductKey(item.product)}
                    className="grid grid-cols-[18px_minmax(0,1fr)] items-center gap-4"
                  >
                    <input
                      type="checkbox"
                      aria-label={`Select ${item.product.name}`}
                      className="h-4 w-4 accent-[#22b162]"
                      checked={selectedItems.includes(item)}
                      onChange={(event) =>
                        setCheckoutSelection(
                          event.target.checked
                            ? [
                                ...selectedItems.map((selected) =>
                                  cartProductKey(selected.product),
                                ),
                                cartProductKey(item.product),
                              ]
                            : selectedItems
                                .filter((selected) => selected !== item)
                                .map((selected) =>
                                  cartProductKey(selected.product),
                                ),
                        )
                      }
                    />
                    <CartItemCard
                      item={item}
                      quotedTotal={
                        quote.currentData
                          ? selectedItems.includes(item)
                            ? quotedItemTotal(
                                quote.currentData.items,
                                selectedItems,
                                item,
                              )
                            : item.quantity * item.product.price
                          : undefined
                      }
                      vendor={vendors.find(
                        (vendor) => vendor.id === item.product.vendorId,
                      )}
                      onDecrease={() =>
                        decreaseQuantity(cartProductKey(item.product))
                      }
                      onIncrease={() =>
                        increaseQuantity(cartProductKey(item.product))
                      }
                      onRemove={() =>
                        removeFromCart(cartProductKey(item.product))
                      }
                    />
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-dashed border-[#d8d8d8] px-6 py-16 text-center">
                  <PackageOpen className="mx-auto text-[#a0a0a0]" size={38} />
                  <h2 className="mt-4 text-lg font-semibold">
                    Your cart is ready for something great
                  </h2>
                  <p className="mt-2 text-sm text-[#777]">
                    Add products from a verified seller and they will appear
                    here.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/vendors")}
                    className="mt-6 rounded-full bg-[#20ad65] px-7 py-3 text-sm font-semibold text-white"
                  >
                    Start shopping
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={() => navigate("/vendors")}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#eef9f3] px-6 text-sm font-medium text-[#20ad65]"
              >
                <Plus size={15} /> Add Item
              </button>
            </section>
            <OrderSummaryCard
              itemCount={itemCount}
              subtotal={subtotal}
              quote={quote.currentData}
              onCheckout={
                catalogLoading ||
                !selectedItems.length ||
                !!catalogError ||
                !!unavailableItems.length ||
                (token && !quote.currentData) ||
                !!quote.error
                  ? undefined
                  : () => navigate("/checkout/delivery-address")
              }
              onChangeLocation={() => navigate("/checkout/delivery-address")}
            />
          </div>
        ) : null}

        {tab === "new" && products.length > 0 && (
          <section className="mt-14">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-xl font-bold">Recommended for You</h2>
              <div className="flex gap-4">
                <button
                  aria-label="Previous recommendations"
                  onClick={() =>
                    recommendations.current?.scrollBy({
                      left: -500,
                      behavior: "smooth",
                    })
                  }
                  className="grid h-10 w-10 place-items-center rounded-full border border-gray-300 text-2xl text-gray-500"
                >
                  ‹
                </button>
                <button
                  aria-label="Next recommendations"
                  onClick={() =>
                    recommendations.current?.scrollBy({
                      left: 500,
                      behavior: "smooth",
                    })
                  }
                  className="grid h-10 w-10 place-items-center rounded-full border border-gray-600 text-2xl"
                >
                  ›
                </button>
              </div>
            </div>
            <div
              ref={recommendations}
              className="flex gap-5 overflow-x-auto pb-5"
            >
              {products
                .filter(
                  (product) =>
                    !items.some((item) => item.product.id === product.id),
                )
                .slice(0, 12)
                .map((product) => (
                  <button
                    key={product.id}
                    onClick={() =>
                      navigate(
                        `/vendors/${product.vendorId}/products/${product.id}`,
                      )
                    }
                    className="w-52 shrink-0 rounded-xl border border-gray-100 p-3 text-left"
                  >
                    <MediaImage
                      src={product.image}
                      alt={product.name}
                      kind="product"
                      className="h-40 w-full rounded-lg bg-[#f8f8f8] object-contain"
                    />
                    <strong className="mt-3 block">
                      {formatNaira(product.price)}
                    </strong>
                    <span className="mt-1 line-clamp-2 text-sm text-gray-500">
                      {product.name}
                    </span>
                  </button>
                ))}
            </div>
          </section>
        )}

        {tab === "ongoing" ? (
          <section className="mt-6 space-y-6">
            {ordersLoading ? (
              <LoadingSkeleton variant="list" label="Loading orders" />
            ) : null}
            {!ordersLoading && !ordersError && !ongoing.length ? (
              <p>No ongoing orders yet.</p>
            ) : null}
            {ongoing.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </section>
        ) : null}

        {tab === "completed" ? (
          <section className="mt-6 space-y-5">
            {ordersLoading ? (
              <LoadingSkeleton variant="list" label="Loading orders" />
            ) : null}
            {!ordersLoading && !ordersError && !completed.length ? (
              <p>No completed orders yet.</p>
            ) : null}
            {completed.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                completed
                onView={() => navigate(`/orders/${order.id}`)}
              />
            ))}
          </section>
        ) : null}
      </main>
    </CommerceLayout>
  );
}
