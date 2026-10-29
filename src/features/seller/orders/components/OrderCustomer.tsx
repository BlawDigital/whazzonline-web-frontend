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
      className={`order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-customer [&_strong]:text-[13px] [&_strong]:font-bold [&_p]:text-[12px] [&_p]:[color:#999] [&_p]:leading-[1.5] [&_p]:[margin:2px_0_0] ${full ? "full" : ""}`}
      aria-label="Customer information"
    >
      <div className="order-customer-row flex gap-[10px] items-center max-[600px]:[&_>_div:nth-child(2)]:min-w-0 max-[600px]:[&_>_div:nth-child(2)]:[overflow-wrap:anywhere]">
        <div className="order-avatar flex items-center justify-center w-[40px] h-[40px] shrink-0 rounded-[50%] overflow-hidden [background:#f3f7f5] [color:#22b162] font-semibold [&_img]:h-[100%] [&_img]:w-[100%] [&_img]:object-cover">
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
          <div className="order-contact-actions ml-[auto] flex gap-[8px] [&_button]:grid [&_button]:place-items-center [&_button]:w-[34px] [&_button]:h-[34px] [&_button]:rounded-[50%] [&_button]:[background:#f5f5f5] [&_button]:[color:#777] [&_a]:grid [&_a]:place-items-center [&_a]:w-[34px] [&_a]:h-[34px] [&_a]:rounded-[50%] [&_a]:[background:#f3faf6] [&_a]:[color:#22b162] max-[600px]:shrink-0">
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
        <div className="order-delivery-address flex items-start gap-[12px] mt-[20px] pt-[12px] [border-top:1px_solid_#f5f5f5] [color:#888] [&_span]:text-[12px] [&_span]:[color:#999] [&_p]:[color:#666]">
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
