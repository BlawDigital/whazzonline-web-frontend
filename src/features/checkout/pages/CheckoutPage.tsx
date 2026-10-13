import { ShieldCheck } from "lucide-react";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  useAddCartItemMutation,
  useCheckoutMutation,
  useGetCartQuery,
  useUpdateCartItemMutation,
} from "../../../api/commerce.api";
import { useCart } from "../../../context/CartContext";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { useMarketplaceCatalog } from "../../../hooks/useMarketplaceCatalog";
import { CommerceBreadcrumb } from "../../../shared/components/CommerceBreadcrumb";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { CommerceLayout } from "../components/CommerceLayout";
import { OrderSummaryCard } from "../components/OrderSummaryCard";
import { PaymentMethodSelector } from "../components/PaymentMethodSelector";
import type { DeliveryAddress, PaymentMethod } from "../types/checkout";

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { items, itemCount, subtotal, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bank");
  const [error, setError] = useState<string | null>(null);
  const { refetch: refetchCart } = useGetCartQuery();
  const {
    products: currentProducts,
    loading: catalogLoading,
    error: catalogError,
  } = useMarketplaceCatalog();
  const [checkout, { isLoading }] = useCheckoutMutation();
  const [addCartItem, { isLoading: isSyncing }] = useAddCartItemMutation();
  const [updateCartItem] = useUpdateCartItemMutation();
  const selectedAddress = (
    location.state as { address?: DeliveryAddress } | null
  )?.address;
  const address =
    selectedAddress &&
    typeof selectedAddress.label === "string" &&
    Number.isFinite(selectedAddress.latitude) &&
    Number.isFinite(selectedAddress.longitude)
      ? selectedAddress
      : null;

  const submit = async () => {
    setError(null);
    try {
      if (!address) {
        setError(
          "Choose and confirm a delivery location before placing your order.",
        );
        return;
      }
      if (catalogLoading || catalogError) {
        setError(
          "We could not verify the current products. Try again when the marketplace is available.",
        );
        return;
      }
      const unavailable = items.find(
        ({ product }) =>
          !currentProducts.some(
            (current) =>
              current.id === product.id &&
              current.vendorId === product.vendorId,
          ),
      );
      if (unavailable) {
        setError(
          `${unavailable.product.name} is no longer listed. Remove it from your cart and choose an available product.`,
        );
        return;
      }
      const currentCart = await refetchCart().unwrap();
      const checkoutItems = await Promise.all(
        items.map(async ({ product, quantity }) => {
          const existing = currentCart.items.find(
            (item) => item.productId === product.id,
          );
          if (existing) {
            if (existing.quantity !== quantity)
              await updateCartItem({ id: existing.id, quantity }).unwrap();
            return { ...existing, quantity };
          }
          return addCartItem({
            productId: product.id,
            vendorId: product.vendorId,
            vendorName: "",
            name: product.name,
            imageUri: product.image,
            unitPrice: product.price,
            quantity,
            deliveryAddress: address.label,
          }).unwrap();
        }),
      );
      if (!checkoutItems.length) {
        setError(
          "Your cart is empty. Add an item before continuing to payment.",
        );
        return;
      }
      await checkout({
        address,
        cartSelection: checkoutItems.map((item) => ({
          cartItemId: item.id,
          quantity: item.quantity,
        })),
        paymentMethod,
      }).unwrap();
      clearCart();
      navigate("/cart?tab=ongoing", { replace: true });
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "We could not place your order. Your cart is safe; please try again.",
        ),
      );
    }
  };

  return (
    <CommerceLayout>
      <main className="mx-auto min-h-[62vh] w-full max-w-[1600px] px-5 py-8 sm:px-8 lg:px-10">
        <CommerceBreadcrumb
          items={[{ label: "Cart", to: "/cart" }, { label: "Checkout" }]}
        />
        <h1 className="mt-10 text-2xl font-semibold sm:text-3xl">Checkout</h1>
        {!address ? (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Choose a delivery location before placing your order.
            <button
              type="button"
              onClick={() => navigate("/checkout/delivery-address")}
              className="ml-2 font-semibold underline"
            >
              Choose location
            </button>
          </div>
        ) : null}
        <div className="mt-8">
          <OrderSummaryCard compact itemCount={itemCount} subtotal={subtotal} />
        </div>
        <section className="mt-7">
          <h2 className="text-sm font-semibold">Payment Method</h2>
          <div className="mt-4">
            <PaymentMethodSelector
              value={paymentMethod}
              onChange={setPaymentMethod}
            />
          </div>
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#f1d98b] bg-[#fff9e8] px-4 py-3 text-xs leading-5 text-[#a06d00]">
            <ShieldCheck className="mt-0.5 shrink-0" size={17} />
            <p>
              This checkout places an order with simulated payment. No card or
              bank account is charged.
            </p>
          </div>
          {error ? (
            <div className="mt-5">
              <ErrorMessage message={error} />
            </div>
          ) : null}
          <div className="mt-9 flex justify-center">
            <button
              type="button"
              disabled={
                isLoading ||
                isSyncing ||
                itemCount === 0 ||
                catalogLoading ||
                !address
              }
              onClick={() => void submit()}
              className="h-12 w-full max-w-xs rounded-xl bg-[#24b56a] text-sm font-semibold text-white hover:bg-[#1f9e5d] disabled:cursor-not-allowed disabled:bg-[#a7d8bd]"
            >
              {isLoading || isSyncing ? (
                <LoadingSkeleton variant="inline" label="Processing order" />
              ) : (
                "Place order"
              )}
            </button>
          </div>
        </section>
      </main>
    </CommerceLayout>
  );
}
