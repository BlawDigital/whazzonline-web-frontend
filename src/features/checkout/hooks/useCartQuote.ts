import { useGetCheckoutQuoteQuery } from "../../../api/commerce.api";
import { useCart } from "../../../context/CartContext";
import { cartProductKey } from "../../../shared/products/productOptions";
export function useCartQuote(deliveryAddress?: string) {
  const { items: allItems, checkoutSelection } = useCart();
  const items = allItems.filter(
    (item) =>
      !checkoutSelection ||
      checkoutSelection.includes(cartProductKey(item.product)),
  );
  return useGetCheckoutQuoteQuery(
    {
      items: items.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
      ...(deliveryAddress ? { deliveryAddress } : {}),
    },
    {
      skip: !items.length,
      pollingInterval: 15000,
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    },
  );
}
