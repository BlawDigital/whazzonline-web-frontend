import { useGetCheckoutQuoteQuery } from "../../../api/commerce.api";
import { useCart } from "../../../context/CartContext";
import { cartProductKey } from "../../../shared/products/productOptions";
import { useAppSelector } from "../../../app/hooks";
export function useCartQuote(deliveryAddress?: string) {
  const token = useAppSelector((state) => state.auth.accessToken);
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
      skip: !token || !items.length,
      pollingInterval: 15000,
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    },
  );
}
