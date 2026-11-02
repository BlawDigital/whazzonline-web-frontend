import { Link } from "react-router-dom";
import { formatNaira } from "../../checkout/utils/currency";
import type { ChatMessage } from "../types/chat";
import { MediaImage } from "../../../shared/media/MediaImage";
import { chatTime } from "../chatTime";

export function MessageBubble({
  message,
  hideProduct = false,
  merchant = false,
}: {
  message: ChatMessage;
  hideProduct?: boolean;
  merchant?: boolean;
}) {
  const outgoing = message.direction === "outgoing";
  return (
    <div className={`mb-4 flex ${outgoing ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] sm:max-w-[70%] ${outgoing ? "items-end" : "items-start"}`}
      >
        {message.imageUri ? (
          <MediaImage
            src={message.imageUri}
            kind="product"
            alt="Shared attachment"
            className="mb-2 max-h-80 w-full rounded-2xl object-contain"
          />
        ) : null}
        <div
          className={`rounded-2xl bg-[#fafafa] px-4 py-3 text-[#252525] ${outgoing ? "rounded-br-md" : "rounded-bl-md"}`}
        >
          {message.invoiceId && (
            <Link
              to={`/invoices/${message.invoiceId}`}
              className="mb-3 block rounded-lg border border-current/20 px-3 py-2 text-sm font-semibold"
            >
              View invoice / receipt ›
            </Link>
          )}
          {message.orderId && (
            <Link
              to={`${merchant ? "/seller" : ""}/orders/${message.orderId}`}
              className="mb-3 block rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-[#085e55]"
            >
              View order ›
            </Link>
          )}
          {message.productContext && !hideProduct ? (
            <div className="mb-3 flex items-center gap-3 rounded-xl bg-white p-3 text-[#222]">
              <MediaImage
                src={message.productContext.imageUri}
                kind="product"
                alt=""
                className="h-12 w-12 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">
                  {message.productContext.name}
                </p>
                <p className="mt-1 text-xs text-[#20ad65]">
                  {formatNaira(message.productContext.unitPrice)} · Qty{" "}
                  {message.productContext.quantity}
                </p>
              </div>
            </div>
          ) : null}
          <p className="whitespace-pre-wrap break-words text-[13px] leading-5 [overflow-wrap:anywhere]">
            {message.kind === "voice" ? "Voice message" : message.text}
          </p>
          <p className="mt-2 text-right text-[10px] text-[#a3acbb]">
            {chatTime(message.sentAt, message.timestampLabel)}
          </p>
        </div>
      </div>
    </div>
  );
}
