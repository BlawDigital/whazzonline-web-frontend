import { expect, it } from "vitest";
import {
  noticeDestination,
  notificationTime,
  recentNotifications,
  type Notice,
} from "./notificationModel";
const notice: Notice = {
  id: "n",
  title: "An update",
  body: "",
  read: false,
  category: "orders",
  type: "order",
  createdAt: "2026-10-21T12:00:00Z",
};
it("shows only the newest five notifications without mutating the feed", () => {
  const rows = Array.from({ length: 8 }, (_, index) => ({
    ...notice,
    id: String(index),
    createdAt: new Date(
      Date.parse(notice.createdAt) + index * 1000,
    ).toISOString(),
  }));
  expect(recentNotifications(rows).map((item) => item.id)).toEqual([
    "7",
    "6",
    "5",
    "4",
    "3",
  ]);
  expect(rows[0].id).toBe("0");
});
it("routes order, offer and product updates to the matching buyer or seller surface", () => {
  expect(noticeDestination({ ...notice, orderId: "order" }, true)).toBe(
    "/seller/orders/order",
  );
  expect(noticeDestination({ ...notice, orderId: "order" }, false)).toBe(
    "/orders/order",
  );
  expect(
    noticeDestination(
      { ...notice, orderId: "purchase", audience: "buyer" },
      true,
    ),
  ).toBe("/orders/purchase");
  expect(noticeDestination({ ...notice, offerId: "deal" }, false)).toBe(
    "/offers?offer=deal",
  );
  expect(
    noticeDestination(
      { ...notice, merchantId: "shop", productId: "product" },
      false,
    ),
  ).toBe("/vendors/shop/products/product");
  expect(
    noticeDestination(
      {
        ...notice,
        type: "inventory",
        merchantId: "shop",
        productId: "product",
      },
      true,
    ),
  ).toBe("/seller/products/product");
});
it("renders fresh, hourly and older notifications with readable dates", () => {
  const now = Date.parse(notice.createdAt);
  expect(notificationTime(new Date(now - 1000).toISOString(), now)).toBe(
    "Just now",
  );
  expect(notificationTime(new Date(now - 7200000).toISOString(), now)).toBe(
    "2 hours ago",
  );
  expect(notificationTime(new Date(now - 86400000).toISOString(), now)).toBe(
    "Yesterday",
  );
  expect(
    notificationTime(new Date(now - 3 * 86400000).toISOString(), now),
  ).toBe("3 days ago");
});
