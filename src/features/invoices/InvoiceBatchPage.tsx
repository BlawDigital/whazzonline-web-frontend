import { Link, useLocation } from "react-router-dom";
import { CommerceLayout } from "../checkout/components/CommerceLayout";
import { type InvoiceBatch, invoiceToken } from "./invoiceApi";
import { formatNaira } from "../checkout/utils/currency";
export default function InvoiceBatchPage() {
  const location = useLocation();
  let batch = location.state as InvoiceBatch | null;
  if (!batch) {
    try {
      const id = new URLSearchParams(location.search).get("order");
      batch = id
        ? JSON.parse(sessionStorage.getItem(`invoice-batch:${id}`) || "null")
        : null;
    } catch {
      /* Invoice links remain available in orders and chat. */
    }
  }
  return (
    <CommerceLayout>
      <main className="mx-auto min-h-[65vh] max-w-2xl px-5 py-10">
        <h1 className="text-2xl font-semibold">Your merchant invoices</h1>
        <p className="mt-3 text-sm leading-6 text-gray-500">
          Open an invoice to choose a payment method. Your receipt appears after
          payment is confirmed.
        </p>
        <div className="mt-6 space-y-3">
          {batch?.invoices.map((invoice) => (
            <Link
              key={invoice.id}
              to={`/invoices/${invoice.id}${(batch?.guestAccessToken ?? invoiceToken(invoice.id)) ? `#token=${batch?.guestAccessToken ?? invoiceToken(invoice.id)}` : ""}`}
              className="flex items-center justify-between gap-4 rounded-xl border border-gray-100 p-5 text-sm"
            >
              <span className="min-w-0 truncate">{invoice.number}</span>
              <strong className="shrink-0 text-[#21b163]">
                {formatNaira(invoice.total)} ›
              </strong>
            </Link>
          ))}
        </div>
        {!batch && (
          <p className="mt-6 text-sm text-gray-500">
            Open your invoice from the order or chat where it was sent.
          </p>
        )}
        <Link to="/chat" className="mt-7 inline-block text-sm text-[#21b163]">
          Chats &amp; Orders
        </Link>
      </main>
    </CommerceLayout>
  );
}
