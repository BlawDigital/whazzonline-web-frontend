export type NotificationSettings = {
  orders: boolean;
  priceSuggestions: boolean;
  inventoryAlerts: boolean;
};
export type SellerNotification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  type: string;
  read: boolean;
  orderId?: string;
  productId?: string;
  ticketId?: string;
};
export type NotificationFeed = {
  notifications: SellerNotification[];
  unreadCount: number;
  counts: Record<string, number>;
  hasMore: boolean;
};
