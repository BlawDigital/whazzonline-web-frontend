import {
  selectionKey,
  cartProductKey,
} from "../../../shared/products/productOptions";
import {
  getCheckoutAttempt,
  saveCheckoutAttempt,
  clearCheckoutAttempt,
} from "../utils/checkoutAttempt";
import { storeInvoices } from "../../invoices/invoiceApi";
import { ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../../store/store";
import {
  useAddCartItemMutation,
  useCheckoutMutation,
  useGetCartQuery,
  useUpdateCartItemMutation,
  useGuestCheckoutMutation,
} from "../../../api/commerce.api";
import { useCart } from "../../../context/CartContext";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { useMarketplaceCatalog } from "../../../hooks/useMarketplaceCatalog";
import { CommerceBreadcrumb } from "../../../shared/components/CommerceBreadcrumb";
import { ErrorMessage } from "../../../shared/components/ErrorMessage";
import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { CommerceLayout } from "../components/CommerceLayout";
import { OrderSummaryCard } from "../components/OrderSummaryCard";
import { PaymentMethodSelector } from "../components/PaymentMethodSelector";
import type { DeliveryAddress, PaymentMethod } from "../types/checkout";
import { useCartQuote } from "../hooks/useCartQuote";
export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    items: allItems,
    checkoutSelection,
    removeFromCart,
    setCheckoutSelection,
  } = useCart();
  const items = allItems.filter(
    (item) =>
      !checkoutSelection ||
      checkoutSelection.includes(cartProductKey(item.product)),
  );
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal = items.reduce(
      (sum, item) => sum + item.quantity * item.product.price,
      0,
    );
  const submission = useRef(false);
  const clearCart = () => {
    items.forEach((item) => removeFromCart(cartProductKey(item.product)));
    setCheckoutSelection(null);
  };
  const accessToken = useSelector((state: RootState) => state.auth.accessToken);
  const isGuest = !accessToken;
  const ownerId = (() => {
    try {
      return accessToken
        ? (
            JSON.parse(
              atob(
                accessToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"),
              ),
            ) as { sub: string }
          ).sub
        : "guest";
    } catch {
      return "guest";
    }
  })();
  const [guestDetails, setGuestDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bank");
  const [error, setError] = useState<string | null>(null);
  const { refetch: refetchCart } = useGetCartQuery(undefined, {
    skip: isGuest,
  });
  const {
    products: currentProducts,
    loading: catalogLoading,
    error: catalogError,
  } = useMarketplaceCatalog();
  const [checkout, { isLoading }] = useCheckoutMutation();
  const [addCartItem, { isLoading: isSyncing }] = useAddCartItemMutation();
  const [updateCartItem] = useUpdateCartItemMutation();
  const [guestCheckout, { isLoading: isGuestLoading }] =
    useGuestCheckoutMutation();
  const selectedAddress = (
    location.state as {
      address?: DeliveryAddress;
    } | null
  )?.address;
  const address =
    selectedAddress &&
    typeof selectedAddress.label === "string" &&
    Number.isFinite(selectedAddress.latitude) &&
    Number.isFinite(selectedAddress.longitude)
      ? selectedAddress
      : null;
  const isProcessing = isLoading || isSyncing || isGuestLoading;
  const quote = useCartQuote(address?.label);
  const submit = async (invoiceOnly = false) => {
    if (submission.current) return;
    submission.current = true;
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
      if (!items.length) {
        setError("Your cart is empty. Add an item before checkout.");
        return;
      }
      if (!quote.currentData || quote.error) {
        setError(
          "Wait for current offer prices to load, or retry the price check below.",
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
      const attempt = getCheckoutAttempt(
        JSON.stringify({
          ownerId: ownerId ?? "guest",
          items: items.map((i) => [
            i.product.id,
            i.product.selectedVariants,
            i.quantity,
          ]),
          address,
          paymentMethod,
          guest: isGuest ? guestDetails : null,
        }),
      );
      const checkoutKey = attempt.key,
        guestAccessToken = attempt.token;
      // Guest checkout
      if (isGuest) {
        if (paymentMethod === "wallet") {
          setError(
            "Sign in to use your wallet, or select another payment method.",
          );
          return;
        }
        const { firstName, lastName, email, phone } = guestDetails;
        if (
          !firstName.trim() ||
          !lastName.trim() ||
          !email.trim() ||
          !phone.trim()
        ) {
          setError("Please complete all your contact details.");
          return;
        }
        const receipt = await guestCheckout({
          idempotencyKey: checkoutKey,
          guestAccessToken,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          address,
          paymentMethod,
          items: items.map(({ product, quantity }) => ({
            productId: product.id,
            selectedVariants: product.selectedVariants,
            quantity,
          })),
        }).unwrap();
        storeInvoices(receipt);
        clearCheckoutAttempt();
        clearCart();
        navigate("/checkout/invoices?order=" + receipt.id, {
          replace: true,
          state: receipt,
        });
        return;
      }
      // Authenticated checkout:
      // Synchronize the selected frontend cart items with the backend.
      let selection = attempt.selection;
      if (!selection) {
        const currentCart = await refetchCart().unwrap();
        const checkoutItems = await Promise.all(
          items.map(async ({ product, quantity }) => {
            const existing = currentCart.items.find(
              (item) =>
                item.productId === product.id &&
                selectionKey(item.selectedVariants) ===
                  selectionKey(product.selectedVariants),
            );
            if (existing) {
              if (existing.quantity !== quantity) {
                await updateCartItem({
                  id: existing.id,
                  quantity,
                }).unwrap();
              }
              return { ...existing, quantity };
            }
            return addCartItem({
              productId: product.id,
              selectedVariants: product.selectedVariants,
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
            "Your cart is empty. Add an item before continuing to checkout.",
          );
          return;
        }
        selection = checkoutItems.map((item) => ({
          cartItemId: item.id,
          quantity: item.quantity,
        }));
        saveCheckoutAttempt({ ...attempt, selection });
      }
      const receipt = await checkout({
        idempotencyKey: checkoutKey,
        address,
        cartSelection: selection,
        paymentMethod: paymentMethod === "wallet" ? "bank" : paymentMethod,
      }).unwrap();
      storeInvoices(receipt);
      clearCheckoutAttempt();
      clearCart();
      navigate(
        paymentMethod === "wallet" && !invoiceOnly
          ? `/checkout/wallet/${receipt.id}`
          : "/checkout/invoices?order=" + receipt.id,
        {
          replace: true,
          state: receipt,
        },
      );
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          "We could not place your order. Your cart is safe; please try again.",
        ),
      );
    } finally {
      submission.current = false;
    }
  };
  return (
    <CommerceLayout>
      <main className="commerce-design">
        <CommerceBreadcrumb
          items={[{ label: "Cart", to: "/cart" }, { label: "Checkout" }]}
        />

        <h1 className="sr-only">Checkout</h1>

        {isGuest ? (
          <section className="mt-7 rounded-2xl border border-[#e7e7e7] bg-white p-5 sm:p-6">
            <h2 className="text-lg font-semibold">Contact details</h2>

            <p className="mt-1 text-sm text-[#777]">
              You can place your order without creating an account.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <input
                required
                autoComplete="given-name"
                placeholder="First name"
                value={guestDetails.firstName}
                onChange={(e) =>
                  setGuestDetails({
                    ...guestDetails,
                    firstName: e.target.value,
                  })
                }
                className="h-12 rounded-xl border border-[#ddd] px-4 text-sm"
              />

              <input
                required
                autoComplete="family-name"
                placeholder="Last name"
                value={guestDetails.lastName}
                onChange={(e) =>
                  setGuestDetails({
                    ...guestDetails,
                    lastName: e.target.value,
                  })
                }
                className="h-12 rounded-xl border border-[#ddd] px-4 text-sm"
              />

              <input
                required
                type="email"
                autoComplete="email"
                placeholder="Email address"
                value={guestDetails.email}
                onChange={(e) =>
                  setGuestDetails({
                    ...guestDetails,
                    email: e.target.value,
                  })
                }
                className="h-12 rounded-xl border border-[#ddd] px-4 text-sm sm:col-span-2"
              />

              <input
                required
                type="tel"
                autoComplete="tel"
                placeholder="Phone number"
                value={guestDetails.phone}
                onChange={(e) =>
                  setGuestDetails({
                    ...guestDetails,
                    phone: e.target.value,
                  })
                }
                className="h-12 rounded-xl border border-[#ddd] px-4 text-sm sm:col-span-2"
              />
            </div>
          </section>
        ) : null}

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
          <OrderSummaryCard
            compact
            itemCount={itemCount}
            subtotal={subtotal}
            quote={quote.currentData}
          />
          {!quote.currentData && !quote.error && items.length > 0 && (
            <p role="status" className="mt-3 text-sm text-gray-500">
              Checking current prices and offers…
            </p>
          )}
          {quote.error && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {getApiErrorMessage(
                quote.error,
                "Unable to check current offer prices.",
              )}{" "}
              <button
                className="underline"
                onClick={() => void quote.refetch()}
              >
                Retry prices
              </button>
            </p>
          )}
        </div>

        <section className="mt-7">
          <h2 className="text-sm font-semibold">Payment Method</h2>

          <div className="mt-4">
            <PaymentMethodSelector
              value={paymentMethod}
              guest={isGuest}
              onChange={setPaymentMethod}
            />
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-xl border border-[#f1d98b] bg-[#fff9e8] px-4 py-3 text-xs leading-5 text-[#a06d00]">
            <ShieldCheck className="mt-0.5 shrink-0" size={17} />

            <p>
              {paymentMethod === "pay_on_delivery"
                ? "You will pay for your order when it arrives. Please ensure your delivery contact details are correct."
                : paymentMethod === "wallet"
                  ? "Enter your wallet PIN on the next screen to authorize this payment."
                  : paymentMethod === "card"
                    ? "Continue to your merchant invoice to pay through their connected secure checkout."
                    : "You will receive an invoice for each merchant, with bank details. Your receipt appears after the merchant confirms payment."}
            </p>
          </div>

          {error ? (
            <div className="mt-5">
              <ErrorMessage message={error} />
            </div>
          ) : null}

          <div className="mt-9 flex flex-col items-center gap-3">
            <button
              type="button"
              disabled={
                isProcessing ||
                itemCount === 0 ||
                catalogLoading ||
                !address ||
                !quote.currentData ||
                !!quote.error
              }
              onClick={() => void submit()}
              className="h-14 w-full max-w-xs rounded-xl bg-[#24b56a] text-sm font-semibold text-white hover:bg-[#1f9e5d] disabled:cursor-not-allowed disabled:bg-[#a7d8bd]"
            >
              {isProcessing ? (
                <LoadingSkeleton variant="inline" label="Processing order" />
              ) : (
                "Proceed to payment"
              )}
            </button>
            <button
              type="button"
              disabled={
                isProcessing ||
                itemCount === 0 ||
                catalogLoading ||
                !address ||
                !quote.currentData ||
                !!quote.error
              }
              onClick={() => void submit(true)}
              className="h-14 w-full max-w-xs rounded-xl border border-gray-100 text-sm disabled:opacity-50"
            >
              View Invoice
            </button>
          </div>
        </section>
      </main>
    </CommerceLayout>
  );
}
