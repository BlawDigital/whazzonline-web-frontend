import { MapPin, MessageCircle, Phone } from "lucide-react";
import type { SellerOrder } from "../types";
import { MediaImage } from "../../../../shared/media/MediaImage";
export function OrderCustomer({
  order,
  full = false,
  busy = false,
  onChat,
}: {
  order: SellerOrder;
  full?: boolean;
  busy?: boolean;
  onChat?: () => void;
}) {
  return (
    <section
      className={`order-panel order-customer ${full ? "full" : ""}`}
      aria-label="Customer information"
    >
      <div className="order-customer-row">
        <div className="order-avatar">
          {order.customer.avatarUrl ? (
            <MediaImage src={order.customer.avatarUrl} kind="avatar" alt="" />
          ) : (
            order.customer.name.slice(0, 1)
          )}
        </div>
        <div>
          <strong>{order.customer.name}</strong>
          <p>
            {full ? order.customer.phone || "Phone not provided" : "Customer"}
          </p>
        </div>
        {onChat && (
          <div className="order-contact-actions">
            <button
              disabled={busy}
              onClick={onChat}
              aria-label="Chat with customer"
            >
              <MessageCircle size={19} />
            </button>
            {order.customer.phone && (
              <a
                href={`tel:${order.customer.phone.replace(/[^+\d]/g, "")}`}
                aria-label="Call customer"
              >
                <Phone size={18} />
              </a>
            )}
          </div>
        )}
      </div>
      {full && (
        <div className="order-delivery-address">
          <MapPin size={15} />
          <div>
            <span>DELIVERY ADDRESS</span>
            <p>{order.deliveryAddress}</p>
          </div>
        </div>
      )}
    </section>
  );
}
