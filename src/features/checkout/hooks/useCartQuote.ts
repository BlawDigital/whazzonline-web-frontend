import { useGetCheckoutQuoteQuery } from "../../../api/commerce.api";
import { useCart } from "../../../context/CartContext";
export function useCartQuote(deliveryAddress?: string) {
  const { items } = useCart();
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
