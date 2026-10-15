import { LoadingSkeleton } from "../../../shared/components/LoadingSkeleton";
import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import type { SellerContext } from "../components/layout/SellerLayout";
import { naira, sellerRequest } from "../api/sellerApi";
type Order = {
  id: string;
  displayId: string;
  status: string;
  total: number;
  customer: {
    name: string;
  };
  items: {
    id: string;
    name: string;
    quantity: number;
  }[];
};
type Notification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
};
type Offer = {
  id: string;
  name?: string;
  type: string;
  status: string;
  endsAt: string;
};
export default function SellerActivityPage({
  kind,
}: {
  kind: "orders" | "notifications" | "offers";
}) {
  const { user, token } = useOutletContext<SellerContext>();
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const path =
      kind === "offers" ? `/vendors/${user.id}/offers` : `/seller/${kind}`;
    void sellerRequest<
      | {
          orders?: Order[];
          notifications?: Notification[];
        }
      | Offer[]
    >(path, token, "GET", undefined, controller.signal)
      .then((data) => {
        if (Array.isArray(data)) setOffers(data);
        else {
          setOrders(data.orders ?? []);
          setNotifications(data.notifications ?? []);
        }
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(cause.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [kind, user.id, token, revision]);
  const transition = async (order: Order, action: "accept" | "reject") => {
    const reason =
      action === "reject"
        ? window.prompt("Why are you rejecting this order?")
        : undefined;
    if (action === "reject" && !reason) return;
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/seller/orders/${order.id}/${action}`,
        token,
        "POST",
        reason ? { reason } : undefined,
      );
      setRevision(revision + 1);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update order.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] seller-tab-content min-h-[400px] [padding:25px_0] leading-[1.8] [&_h2]:text-[20px] [&_h2]:font-semibold [&_h2]:mb-[15px] [&_article]:[border-bottom:1px_solid_#eee] [&_article]:[padding:15px_0]">
      <h1 className="text-2xl font-medium capitalize">{kind}</h1>
      {loading && <LoadingSkeleton label={`Loading ${kind}`} />}
      {error && (
        <p
          className="seller-error [color:#b42318] text-[14px] [margin:20px_auto] text-center max-w-[640px] [&_button]:ml-[15px] [&_button]:underline"
          role="alert"
        >
          {error}
          <button
            onClick={() => {
              setError("");
              setLoading(true);
              setRevision(revision + 1);
            }}
          >
            Retry
          </button>
        </p>
      )}
      {!loading &&
        !error &&
        kind === "orders" &&
        (orders.length ? (
          orders.map((order) => (
            <article key={order.id}>
              <h2>Order #{order.displayId}</h2>
              <p>
                {order.customer.name} · {order.status} · {naira(order.total)}
              </p>
              {order.items.map((item) => (
                <p key={item.id}>
                  {item.name} × {item.quantity}
                </p>
              ))}
              {order.status === "pending" && (
                <div className="flex gap-3 mt-3">
                  <button
                    disabled={busy}
                    className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] green"
                    onClick={() => void transition(order, "accept")}
                  >
                    Accept order
                  </button>
                  <button
                    disabled={busy}
                    className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] button-outline"
                    onClick={() => void transition(order, "reject")}
                  >
                    Reject order
                  </button>
                </div>
              )}
            </article>
          ))
        ) : (
          <p>No orders yet.</p>
        ))}
      {!loading &&
        !error &&
        kind === "notifications" &&
        (notifications.length ? (
          notifications.map((item) => (
            <article key={item.id}>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
              <small>{new Date(item.createdAt).toLocaleString()}</small>
            </article>
          ))
        ) : (
          <p>No notifications yet.</p>
        ))}
      {!loading &&
        !error &&
        kind === "offers" &&
        (offers.length ? (
          offers.map((offer) => (
            <article key={offer.id}>
              <h2>{offer.name || offer.type.replace(/_/g, " ")}</h2>
              <p>
                {offer.status} · Ends {new Date(offer.endsAt).toLocaleString()}
              </p>
            </article>
          ))
        ) : (
          <p>No offers yet. Add a promo price when publishing a product.</p>
        ))}
      <Link
        to="/seller/shop"
        className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] button-outline mt-6"
      >
        Back to shop
      </Link>
    </main>
  );
}
