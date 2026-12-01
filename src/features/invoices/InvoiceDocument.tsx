import { MediaImage } from "../../shared/media/MediaImage";
import { PaymentDocumentBrand } from "../../shared/components/PaymentDocumentBrand";
import type { Invoice } from "./invoiceApi";
import { formatNaira } from "../checkout/utils/currency";


const DISPLAY_TIME_ZONE = "Africa/Lagos";

const formatDate = (value: string | Date) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: DISPLAY_TIME_ZONE,
  });

const formatDateTime = (value: string | Date) =>
  new Date(value).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: DISPLAY_TIME_ZONE,
  });

export function InvoiceDocument({ invoice }: { invoice: Invoice }) {
  const isPaid = invoice.status === "PAID";
  const paidWithWallet = invoice.paymentMethod === "wallet" && isPaid;


  const purchaseDate = isPaid && invoice.paidAt ? invoice.paidAt : invoice.createdAt;

  return (
    <section className="mx-auto max-w-[1180px] rounded-[22px] border border-gray-200 bg-white p-5 sm:p-12 print:max-w-none print:border-0 print:p-4">
      <div className="flex justify-between gap-5 border-b border-gray-100 pb-8">
        <div>
          <div className="[&>div]:m-0 [&>div]:border-0 [&>div]:p-0 [&_p]:hidden">
            <PaymentDocumentBrand />
          </div>
          <h1 className="mt-2 text-2xl font-bold">
            {isPaid ? "Receipt" : "Invoice"}
          </h1>
        </div>
        <div className="max-w-[55%] text-right">
          <p className="text-[10px] tracking-widest text-gray-400">
            {isPaid ? "RECEIPT NUMBER" : "INVOICE NUMBER"}
          </p>
          <strong className="mt-2 block break-all text-base">
            {invoice.receiptNumber ?? invoice.number}
          </strong>
          <p className="mt-4 text-[10px] tracking-widest text-gray-400">
            {isPaid ? "DATE OF PURCHASE" : "ORDER DATE"}
          </p>
          <strong className="mt-1 block text-sm">
            {formatDate(purchaseDate)}
          </strong>
        </div>
      </div>
      <div className="my-10 grid gap-7 sm:grid-cols-3 sm:items-start">
        <section className="p-3">
          <h2 className="text-[10px] font-semibold tracking-widest text-gray-400">
            BILL TO
          </h2>
          <strong className="mt-4 block text-sm">
            {invoice.recipient?.name ?? invoice.customerName ?? "Guest shopper"}
          </strong>
          {[
            invoice.recipient?.email ?? invoice.customerEmail,
            invoice.recipient?.phone ?? invoice.customerPhone,
          ]
            .filter(Boolean)
            .map((value) => (
              <p className="mt-2 break-words text-xs text-gray-500" key={value}>
                {value}
              </p>
            ))}
        </section>
        <section className="p-3">
          <h2 className="text-[10px] font-semibold tracking-widest text-gray-400">
            SHIP TO
          </h2>
          <p className="mt-4 whitespace-pre-line text-sm leading-6 text-gray-500">
            {invoice.deliveryAddress}
          </p>
        </section>
        <section className="rounded-xl border border-gray-100 bg-[#fcfcfc] p-5">
          <h2 className="text-[10px] font-semibold tracking-widest text-gray-400">
            MERCHANT
          </h2>
          <strong className="mt-4 block text-sm">{invoice.merchantName}</strong>
          {invoice.merchantProfileId && (
            <p className="mt-2 break-all text-xs text-gray-500">
              Business ID: {invoice.merchantProfileId}
            </p>
          )}
        </section>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] text-left">
          <thead>
            <tr className="border-b border-gray-100 text-[10px] tracking-wider text-gray-400">
              <th className="pb-5 font-semibold">ITEM DESCRIPTION</th>
              <th className="px-3 pb-5 font-semibold">QTY</th>
              <th className="px-3 pb-5 text-right font-semibold">UNIT PRICE</th>
              <th className="pb-5 text-right font-semibold">AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr key={item.id} className="border-b border-gray-100">
                <td className="py-5">
                  <div className="flex items-center gap-4">
                    <MediaImage
                      src={item.imageUri}
                      kind="product"
                      alt=""
                      className="h-[72px] w-[72px] rounded-xl border border-gray-100 bg-[#f8f8f8] object-contain"
                    />
                    <div>
                      <strong className="block max-w-[300px] text-xs">
                        {item.name}
                      </strong>
                      <p className="mt-2 text-[11px] text-gray-500">
                        Store: {invoice.merchantName}
                      </p>
                      {item.selectedVariants && (
                        <p className="mt-1 text-[11px] text-gray-500">
                          {Object.values(item.selectedVariants).join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-3 text-sm">{item.quantity}</td>
                <td className="px-3 text-right text-sm">
                  {formatNaira(item.unitPrice)}
                </td>
                <td className="text-right text-sm font-semibold">
                  {formatNaira(item.unitPrice * item.quantity)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-12 grid gap-8 sm:grid-cols-[1fr_340px]">
        <section className="p-3">
          <h2 className="text-[10px] font-semibold tracking-widest text-gray-400">
            {paidWithWallet ? "PAYMENT DETAILS" : "ACCOUNT DETAILS"}
          </h2>
          {paidWithWallet ? (
            <>
              <strong className="mt-5 block text-sm">Paid from Wallet</strong>
              <p className="mt-2 break-all text-xs text-gray-500">
                {invoice.confirmationReference}
              </p>
            </>
          ) : (
            <>
              <strong className="mt-5 block text-sm">
                {invoice.bank.bankName}
              </strong>
              <p className="mt-2 text-sm text-gray-500">
                {invoice.bank.accountName}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {invoice.bank.accountNumber}
              </p>
            </>
          )}
        </section>
        <section className="space-y-4 text-sm">
          <div className="flex justify-between text-gray-500">
            <span>
              Subtotal (
              {invoice.items.reduce((sum, item) => sum + item.quantity, 0)}{" "}
              items)
            </span>
            <span>{formatNaira(invoice.subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>Delivery Fee</span>
            <span>{formatNaira(invoice.deliveryFee)}</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>Service Charge</span>
            <span>{formatNaira(0)}</span>
          </div>
          <div className="flex items-center justify-between border-t border-gray-100 pt-5">
            <strong>Total Amount</strong>
            <strong className="text-[28px] text-[#22b162]">
              {formatNaira(invoice.total)}
            </strong>
          </div>
        </section>
      </div>
      {isPaid && (
        <p className="mt-7 text-xs text-[#22b162]">
          Paid {invoice.paidAt ? formatDateTime(invoice.paidAt) : ""} ·{" "}
          {invoice.confirmationReference}
        </p>
      )}
      {invoice.status === "VOID" && (
        <p className="mt-7 text-sm text-red-600">
          Cancelled or expired. Do not send payment.
        </p>
      )}
      {invoice.paymentIssue && (
        <p className="mt-7 text-sm text-amber-700">
          Payment was received after cancellation. Contact the merchant to
          arrange fulfilment or a refund.
        </p>
      )}
    </section>
  );
}