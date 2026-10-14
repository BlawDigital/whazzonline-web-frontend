import { Link } from "react-router-dom";
import { formatNaira } from "../../checkout/utils/currency";
import type { ChatMessage } from "../types/chat";
import { MediaImage } from "../../../shared/media/MediaImage";

export function MessageBubble({ message }: { message: ChatMessage }) {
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
            className="mb-2 max-h-80 w-full rounded-2xl object-cover"
          />
        ) : null}
        <div
          className={`rounded-2xl px-4 py-3 ${outgoing ? "rounded-br-md bg-[#20ad65] text-white" : "rounded-bl-md bg-white text-[#222] shadow-sm"}`}
        >
          {message.invoiceId && (
            <Link
              to={`/invoices/${message.invoiceId}`}
              className="mb-3 block rounded-lg border border-current/20 px-3 py-2 text-sm font-semibold"
            >
              View invoice / receipt ›
            </Link>
          )}
          {message.productContext ? (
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
          <p className="whitespace-pre-wrap text-sm leading-6">
            {message.kind === "voice" ? "Voice message" : message.text}
          </p>
          <p
            className={`mt-1 text-right text-[10px] ${outgoing ? "text-white/75" : "text-[#777]"}`}
          >
            {message.timestampLabel}
          </p>
        </div>
      </div>
    </div>
  );
}
