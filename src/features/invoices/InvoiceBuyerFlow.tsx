import { downloadInvoicePdf } from "./downloadInvoicePdf";
import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  Check,
  Copy,
  Download,
  Package,
  Printer,
  X,
} from "lucide-react";
import { InvoiceDocument } from "./InvoiceDocument";
import {
  invoiceToken,
  useReportTransferMutation,
  type Invoice,
} from "./invoiceApi";
import { formatNaira } from "../checkout/utils/currency";
import { getApiErrorMessage } from "../../core/api/getApiErrorMessage";

// The URL stores only the current step. Payment status always comes from the server.
export function InvoiceBuyerFlow({ invoice }: { invoice: Invoice }) {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [report, { isLoading }] = useReportTransferMutation();
  const [remitterName, setRemitterName] = useState("");
  const [amount, setAmount] = useState(String(invoice.total));
  const [reference, setReference] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const attempt = useRef<{ signature: string; id: string } | null>(null);
  const lock = useRef(false);
  const step = params.get("step") || "invoice";
  const waiting = invoice.status === "PAYMENT_REPORTED";
  const packed = invoice.status === "PAID" && step !== "invoice";
  const go = (next: string) => {
    const updated = new URLSearchParams(params);
    updated.set("step", next);
    navigate({
      pathname: location.pathname,
      search: `?${updated}`,
      hash: location.hash,
    });
    setError("");
  };
  const receiptPreview = files.find((file) => file.type.startsWith("image/"));
  const [preview, setPreview] = useState("");
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);
  function chooseFiles(next: File[]) {
    setFiles(next);
    const image = next.find((file) => file.type.startsWith("image/"));
    setPreview(image ? URL.createObjectURL(image) : "");
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (lock.current) return;
    const transferAmount = Number(amount);
    if (
      remitterName.trim().length < 2 ||
      !Number.isFinite(transferAmount) ||
      transferAmount <= 0 ||
      !files.length
    ) {
      setError(
        "Enter the remitter’s name, transfer amount and attach your receipt.",
      );
      return;
    }
    const signature = JSON.stringify([
      invoice.id,
      remitterName.trim(),
      transferAmount,
      reference.trim(),
      files.map((f) => [f.name, f.size, f.lastModified]),
    ]);
    if (attempt.current?.signature !== signature)
      attempt.current = { signature, id: crypto.randomUUID() };
    lock.current = true;
    setError("");
    try {
      await report({
        id: invoice.id,
        requestId: attempt.current.id,
        remitterName: remitterName.trim(),
        transferAmount,
        reference: reference.trim(),
        note: "",
        evidence: files,
      }).unwrap();
      go("submitted");
    } catch (cause) {
      setError(
        getApiErrorMessage(
          cause,
          "Unable to send your receipt. Please try again.",
        ),
      );
    } finally {
      lock.current = false;
    }
  }

  if (packed || (waiting && step !== "invoice"))
    return (
      <section className="mx-auto flex min-h-[650px] max-w-xl flex-col items-center justify-center px-4 py-20 text-center sm:min-h-[800px]">
        <div aria-hidden="true" className="relative mb-14 h-40 w-40">
          <Package
            className="absolute left-12 top-0 text-[#cba765]"
            size={48}
          />
          <Package
            className="absolute bottom-0 left-6 text-[#cba765]"
            size={100}
          />
        </div>
        <h1 className="text-2xl font-semibold sm:text-[32px]">
          {packed
            ? "Your order is being packed."
            : "Your transfer is being reviewed."}
        </h1>
        <p className="mt-3 text-base leading-7 text-[#888]">
          {packed
            ? "Please wait a bit while your order is being packed. You can track it to see the progress."
            : `Your receipt has been sent to ${invoice.merchantName}. Your order will be confirmed when the merchant verifies the payment.`}
        </p>
        <Link
          to="/vendors"
          className="mt-8 w-full rounded-full bg-[#21b163] py-4 text-white"
        >
          Go Home
        </Link>
        <button
          onClick={() => go("invoice")}
          className="mt-5 text-sm text-[#21b163]"
        >
          {packed ? "View receipt" : "View invoice"}
        </button>
      </section>
    );

  if (invoice.status === "OPEN" && step === "submitted")
    return (
      <section className="mx-auto max-w-xl py-20 text-center">
        <h1 className="text-2xl font-semibold">Review your transfer</h1>
        <p className="mt-3 text-sm text-gray-500">
          {invoice.reports.find((r) => r.reviewNote)?.reviewNote ||
            "Your transfer is not confirmed. Check the invoice and submit a new receipt if needed."}
        </p>
        <button onClick={() => go("voucher")} className="commerce-primary mt-8">
          Update transfer receipt
        </button>
      </section>
    );

  if (invoice.status === "OPEN" && step === "voucher")
    return (
      <section className="pb-6">
        <button
          onClick={() => go("transfer")}
          className="mb-10 flex items-center gap-2 text-xs"
        >
          <ArrowLeft size={16} /> PAYMENT VOUCHER
        </button>
        <h1 className="text-2xl font-semibold sm:text-[28px]">
          Already transferred?
        </h1>
        <p className="mt-2 text-sm text-[#777]">
          Attach your transfer receipt and fill in the transaction
          description or reference.
        </p>
        <form
          onSubmit={(event) => void submit(event)}
          className="mt-8 space-y-6"
        >
          <label className="block text-sm">
            Name of remitter <span aria-hidden="true">*</span>
            <input
              required
              minLength={2}
              maxLength={120}
              autoComplete="name"
              value={remitterName}
              onChange={(event) => setRemitterName(event.target.value)}
              placeholder="Name on the sending account"
              className="mt-2 block h-14 w-full rounded-lg bg-[#fafafa] px-4 text-sm outline-green-600"
            />
          </label>
          <label className="block text-sm">
            Transfer amount <span aria-hidden="true">*</span>
            <input
              required
              type="number"
              inputMode="decimal"
              min="0.01"
              max="1000000000"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-2 block h-14 w-full rounded-lg bg-[#fafafa] px-4 text-sm outline-green-600"
            />
          </label>
          <label className="block text-sm">
            Reference number (optional)
            <input
              maxLength={120}
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="Transaction description or reference"
              className="mt-2 block h-14 w-full rounded-lg bg-[#fafafa] px-4 text-sm outline-green-600"
            />
          </label>
          <div>
            <p className="text-sm">
              Upload transfer receipt <span aria-hidden="true">*</span>
            </p>
            <label className="relative mt-2 flex min-h-52 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-200 bg-[#fafafa] p-5 sm:max-w-[600px]">
              {receiptPreview && preview ? (
                <img
                  src={preview}
                  alt="Transfer receipt preview"
                  className="mb-3 max-h-40 max-w-full object-contain"
                />
              ) : (
                <Camera size={26} className="mb-3 text-gray-400" />
              )}
              <span className="text-sm text-gray-500">
                {files.length ? "Replace receipt files" : "Upload image or PDF"}
              </span>
              <span className="mt-2 text-xs text-gray-400">
                Up to 3 files · 5 MB each
              </span>
              <input
                aria-label="Upload transfer receipt"
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,application/pdf"
                disabled={isLoading}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                onChange={(event) => {
                  const selected = Array.from(event.target.files ?? []);
                  if (
                    selected.length > 3 ||
                    selected.some(
                      (file) =>
                        file.size > 5 * 1024 * 1024 ||
                        ![
                          "image/png",
                          "image/jpeg",
                          "image/webp",
                          "application/pdf",
                        ].includes(file.type),
                    )
                  ) {
                    setError(
                      "Choose up to 3 images or PDFs, no larger than 5 MB each.",
                    );
                    event.target.value = "";
                    return;
                  }
                  chooseFiles(selected);
                  setError("");
                }}
              />
            </label>
            <ul className="mt-3 space-y-2">
              {files.map((file, index) => (
                <li
                  key={`${file.name}:${index}`}
                  className="flex max-w-[600px] items-center gap-3 text-xs text-gray-600"
                >
                  <span className="min-w-0 flex-1 truncate">{file.name}</span>
                  <button
                    type="button"
                    disabled={isLoading}
                    aria-label={`Remove ${file.name}`}
                    onClick={() =>
                      chooseFiles(files.filter((_, i) => i !== index))
                    }
                  >
                    <X size={16} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="flex justify-center pt-8">
            <button
              disabled={isLoading}
              className="w-full max-w-[380px] rounded-xl bg-[#21b163] px-6 py-4 font-semibold text-white disabled:opacity-50"
            >
              {isLoading ? "Sending receipt…" : "I’ve transferred"}
            </button>
          </div>
        </form>
      </section>
    );

  if (invoice.status === "OPEN" && step === "transfer")
    return (
      <section className="pb-10">
        <button
          onClick={() => go("invoice")}
          className="mb-10 flex items-center gap-2 text-xs"
        >
          <ArrowLeft size={16} /> BANK TRANSFER
        </button>
        <h1 className="text-2xl font-semibold">Pay by bank transfer</h1>
        <p className="mt-3 text-sm text-gray-500">
          Transfer {formatNaira(invoice.total)} to the merchant’s account below.
        </p>
        <div className="mt-8 rounded-2xl border border-gray-100 bg-[#fafafa] p-6 sm:p-10">
          <p className="text-sm text-gray-500">{invoice.bank.bankName}</p>
          <strong className="mt-4 block break-all text-3xl">
            {invoice.bank.accountNumber}
          </strong>
          <p className="mt-2 text-sm">{invoice.bank.accountName}</p>
          <button
            className="mt-5 flex items-center gap-2 text-sm text-[#21b163]"
            onClick={() => {
              void navigator.clipboard
                .writeText(invoice.bank.accountNumber)
                .then(() => setCopied(true))
                .catch(() => setError("Copy the account number shown above."));
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}{" "}
            {copied ? "Copied" : "Copy account number"}
          </button>
          <div className="mt-7 flex flex-wrap justify-between gap-3 border-t border-gray-200 pt-5">
            <strong>Total Amount</strong>
            <strong className="text-xl text-[#21b163]">
              {formatNaira(invoice.total)}
            </strong>
          </div>
        </div>
        <p className="mt-5 text-sm text-gray-500">
          After transferring, upload your receipt so the merchant can verify
          your payment.
        </p>
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="commerce-center-actions">
          <button onClick={() => go("voucher")} className="commerce-primary">
            I’ve made the transfer
          </button>
        </div>
      </section>
    );

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link
          to={`/orders/${invoice.orderId}`}
          className="flex items-center gap-2 text-xs"
        >
          <ArrowLeft size={16} /> BACK TO ORDER
        </Link>
        <div className="flex gap-3">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-3 text-xs font-semibold"
          >
            <Printer size={20} /> Print Invoice
          </button>
          <button
            onClick={() => downloadInvoicePdf(invoice)}
            className="flex items-center gap-2 rounded-lg bg-[#21b163] px-3 py-3 text-xs font-semibold text-white"
          >
            <Download size={20} /> Download PDF
          </button>
        </div>
      </div>
      <InvoiceDocument invoice={invoice} />
      <div className="commerce-center-actions print:hidden">
        {invoice.status === "OPEN" ? (
          <button onClick={() => go("transfer")} className="commerce-primary">
            Proceed to payment
          </button>
        ) : waiting ? (
          <button onClick={() => go("submitted")} className="commerce-primary">
            View payment status
          </button>
        ) : invoice.status === "PAID" ? (
          <Link to={`/orders/${invoice.orderId}`} className="commerce-primary">
            View order
          </Link>
        ) : null}
        {invoice.walletPaymentAvailable && (
          <Link
            to={`/checkout/wallet/${invoice.orderId}`}
            className="commerce-secondary"
          >
            Pay from Wallet
          </Link>
        )}
      </div>
      {invoiceToken(invoice.id) && (
        <p className="mt-4 text-center text-xs text-gray-500 print:hidden">
          Keep your guest invoice link to return to your receipt.
        </p>
      )}
    </>
  );
}
