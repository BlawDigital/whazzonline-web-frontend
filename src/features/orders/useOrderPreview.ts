import { useGetCartQuery, type ServerOrder } from "../../api/commerce.api";
import type { OrderPreview } from "../checkout/types/checkout";

export function toOrderPreview(order: ServerOrder): OrderPreview {
  return {
    id: order.id,
    invoices: order.invoices,
    status: order.status === "delivered" ? "completed" : "ongoing",
    total: order.total,
    itemCount: order.items.reduce((total, item) => total + item.quantity, 0),
    name: order.items.map((item) => item.name).join(", "),
    image: order.items[0]?.imageUri || "",
    deliveryAddress: order.deliveryAddress,
    items: order.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      name: item.name,
      image: item.imageUri,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  };
}

export function useOrderPreview(orderId?: string) {
  const { data, isLoading, error } = useGetCartQuery();
  const order = [
    ...(data?.ongoingOrders || []),
    ...(data?.completedOrders || []),
  ].find((entry) => entry.id === orderId);
  return { order: order ? toOrderPreview(order) : null, isLoading, error };
}

