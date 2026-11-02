import { downloadPdf, type PdfLine } from "../../shared/documents/pdf";
import type { Invoice } from "./invoiceApi";

export function invoicePdfLines(invoice: Invoice): PdfLine[] {
  const paid = invoice.status === "PAID";
  const money = (amount: number) =>
    `${invoice.currency || "NGN"} ${amount.toLocaleString("en-NG", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return [
    { text: "Whazzonline", bold: true, size: 22 },
    {
      text: `${paid ? "RECEIPT" : "INVOICE"} ${invoice.receiptNumber || invoice.number}`,
      bold: true,
      size: 16,
    },
    { text: `Status: ${invoice.status.replaceAll("_", " ")}` },
    { text: `Order: ${invoice.orderId}` },
    {
      text: `Issued: ${new Date(invoice.createdAt).toLocaleDateString("en-GB")}`,
    },
    ...(invoice.paidAt
      ? [
          {
            text: `Paid: ${new Date(invoice.paidAt).toLocaleDateString("en-GB")}`,
          },
        ]
      : []),
    { text: `Merchant: ${invoice.merchantName}`, bold: true },
    {
      text: `Bill to: ${invoice.recipient?.name || invoice.customerName || "Guest shopper"}`,
    },
    {
      text: [
        invoice.recipient?.email || invoice.customerEmail,
        invoice.recipient?.phone || invoice.customerPhone,
      ]
        .filter(Boolean)
        .join(" | "),
    },
    {
      text: `Ship to: ${invoice.deliveryAddress || "Collection from merchant"}`,
    },
    { text: "Items", bold: true, size: 14 },
    ...invoice.items.flatMap((item): PdfLine[] => [
      { text: item.name, bold: true },
      ...(item.selectedVariants
        ? [
            {
              text: Object.entries(item.selectedVariants)
                .map(([key, value]) => `${key}: ${value}`)
                .join(" | "),
            },
          ]
        : []),
      {
        text: `Qty ${item.quantity} x ${money(item.unitPrice)} = ${money(item.quantity * item.unitPrice)}`,
      },
    ]),
    { text: `Subtotal: ${money(invoice.subtotal)}` },
    { text: `Delivery: ${money(invoice.deliveryFee)}` },
    { text: `TOTAL: ${money(invoice.total)}`, bold: true, size: 16 },
    { text: `Payment method: ${invoice.paymentMethod.replaceAll("_", " ")}` },
    ...(invoice.confirmationReference
      ? [{ text: `Payment reference: ${invoice.confirmationReference}` }]
      : []),
    ...(!paid
      ? [
          {
            text: "Payment has not been confirmed. This document is not proof of payment.",
          },
        ]
      : []),
  ];
}
export function downloadInvoicePdf(invoice: Invoice) {
  downloadPdf(
    invoice.receiptNumber || invoice.number,
    invoicePdfLines(invoice),
  );
}
