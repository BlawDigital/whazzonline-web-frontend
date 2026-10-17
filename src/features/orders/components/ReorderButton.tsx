import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useAddCartItemMutation,
  type ServerOrder,
} from "../../../api/commerce.api";
import { getApiErrorMessage } from "../../../core/api/getApiErrorMessage";
import { useCart } from "../../../context/CartContext";
import { useMarketplaceCatalog } from "../../../hooks/useMarketplaceCatalog";
export function ReorderButton({
  order,
  className = "",
  label = "Re-order",
}: {
  order: ServerOrder;
  className?: string;
  label?: string;
}) {
  const [addItem, { isLoading }] = useAddCartItemMutation();
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { addCartItems } = useCart();
  const catalog = useMarketplaceCatalog();
  async function reorder() {
    setError("");
    try {
      for (const item of order.items) {
        const product = catalog.products.find(
          (product) =>
            product.id === item.productId && product.vendorId === item.vendorId,
        );
        if (!product)
          throw new Error(
            `${item.name} is no longer available. Any available items already added remain in your cart.`,
          );
        await addItem({
          productId: item.productId,
          vendorId: item.vendorId,
          vendorName: item.vendorName,
          name: item.name,
          imageUri: item.imageUri,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          deliveryAddress: order.deliveryAddress,
        }).unwrap();
        addCartItems([{ product, quantity: item.quantity }]);
      }
      navigate("/cart");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : getApiErrorMessage(
              cause,
              "Some items could not be added. Check your cart before trying again.",
            ),
      );
    }
  }
  return (
    <div>
      <button
        type="button"
        disabled={
          isLoading || catalog.loading || !!catalog.error || !order.items.length
        }
        onClick={() => void reorder()}
        className={`rounded-full bg-[#22b162] px-6 py-2 text-sm text-white disabled:opacity-50 ${className}`}
      >
        {isLoading ? "Adding…" : label}
      </button>
      {error && (
        <p role="alert" className="mt-2 max-w-sm text-xs text-red-600">
          {error}{" "}
          <a href="/cart" className="underline">
            View cart
          </a>
        </p>
      )}
    </div>
  );
}
