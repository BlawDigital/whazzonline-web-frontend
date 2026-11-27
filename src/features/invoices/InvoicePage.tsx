import { downloadInvoicePdf } from "./downloadInvoicePdf";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Download, Printer, X } from "lucide-react";
import { InvoiceDocument } from "./InvoiceDocument";
import { InvoiceBuyerFlow } from "./InvoiceBuyerFlow";
import { TransferEvidence } from "./TransferEvidence";
import { CommerceLayout } from "../checkout/components/CommerceLayout";
import { LoadingSkeleton } from "../../shared/components/LoadingSkeleton";
import { formatNaira } from "../checkout/utils/currency";
import {
  useGetInvoiceQuery,
  useReportTransferMutation,
  useConfirmInvoiceMutation,
  useRejectTransferMutation,
  useCancelInvoiceMutation,
  useSecureInvoiceCheckoutMutation,
  useVerifyInvoiceMutation,
  invoiceToken,
} from "./invoiceApi";
import { getApiErrorMessage } from "../../core/api/getApiErrorMessage";
function ConfirmDialog({
  onClose,
  onConfirm,
  busy,
  amount,
}: {
  onClose: () => void;
  onConfirm: (reference: string) => void;
  busy: boolean;
  amount: number;
}) {
  const node = useRef<HTMLDialogElement>(null);
  const [reference, setReference] = useState("");
  useEffect(() => {
    const dialog = node.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return createPortal(
    <dialog
      ref={node}
      onCancel={() => {
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md rounded-2xl border-0 bg-white p-6 shadow-xl backdrop:bg-black/45"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Confirm money received</h2>
        <button
          disabled={busy}
          onClick={onClose}
          aria-label="Close confirmation"
        >
          <X size={20} />
        </button>
      </div>
      <p className="mt-4 text-sm leading-6 text-gray-500">
        Check your bank account and confirm that you received{" "}
        {formatNaira(amount)}. A buyer’s transfer report alone does not confirm
        payment.
      </p>
      <label className="mt-4 block text-xs text-gray-500">
        Bank transaction reference
        <input
          autoFocus
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          maxLength={120}
          className="mt-2 w-full rounded-lg border border-gray-200 p-3 text-sm"
        />
      </label>
      <div className="mt-5 flex justify-end gap-3">
        <button
          disabled={busy}
          onClick={onClose}
          className="rounded-full border border-gray-200 px-5 py-2.5 text-sm"
        >
          Cancel
        </button>
        <button
          disabled={busy || reference.trim().length < 2}
          onClick={() => onConfirm(reference.trim())}
          className="rounded-full bg-[#21b163] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
        >
          {busy ? "Confirming…" : "Money received"}
        </button>
      </div>
    </dialog>,
    document.body,
  );
}
export default function InvoicePage() {
  const { invoiceId = "" } = useParams();
  const [params, setParams] = useSearchParams();
  const ready = true;
  useEffect(() => {
    const token = new URLSearchParams(window.location.hash.slice(1)).get(
      "token",
    );
    if (token && /^[a-f0-9]{64}$/.test(token)) {
      try {
        sessionStorage.setItem(`invoice-token:${invoiceId}`, token);
        window.history.replaceState(
          null,
          "",
          window.location.pathname + window.location.search,
        );
      } catch {
        /* Keep the token in the URL when browser storage is unavailable. */
      }
    }
  }, [invoiceId]);
  const query = useGetInvoiceQuery(invoiceId, {
    skip: !ready,
    pollingInterval: 15000,
    refetchOnFocus: true,
  });
  const [report, { isLoading: reporting }] = useReportTransferMutation();
  const [confirm, { isLoading: confirming }] = useConfirmInvoiceMutation();
  const [reject, { isLoading: rejecting }] = useRejectTransferMutation();
  const [cancel, { isLoading: cancelling }] = useCancelInvoiceMutation();
  const [secure, { isLoading: opening }] = useSecureInvoiceCheckoutMutation();
  const [verify, { isLoading: verifying }] = useVerifyInvoiceMutation();
  const [reference, setReference] = useState(""),
    [note, setNote] = useState(""),
    [error, setError] = useState(""),
    [dialog, setDialog] = useState(false),
    [rejectingId, setRejectingId] = useState<string | null>(null),
    [rejectionNote, setRejectionNote] = useState("");
  const [evidence, setEvidence] = useState<File[]>([]);
  const reportAttempt = useRef<
    { signature: string; requestId: string } | undefined
  >(undefined);
  function reportRequestId() {
    const signature = JSON.stringify([
      invoiceId,
      reference,
      note,
      evidence.map((file) => [file.name, file.size, file.lastModified]),
    ]);
    if (reportAttempt.current?.signature !== signature)
      reportAttempt.current = { signature, requestId: crypto.randomUUID() };
    return reportAttempt.current.requestId;
  }
  const checked = useRef(false);
  const invoice = query.currentData;
  useEffect(() => {
    if (!ready || params.get("verify") !== "1" || checked.current) return;
    checked.current = true;
    void verify(invoiceId)
      .unwrap()
      .then(() => setParams({}, { replace: true }))
      .catch((e) =>
        setError(
          getApiErrorMessage(
            e,
            "Payment has not been verified. Retry verification below.",
          ),
        ),
      );
  }, [ready, params, invoiceId, verify, setParams]);
  async function action(run: () => Promise<unknown>) {
    setError("");
    try {
      await run();
    } catch (e) {
      setError(
        getApiErrorMessage(
          e,
          "Unable to complete this action. Please try again.",
        ),
      );
    }
  }
  if (invoice && !invoice.isMerchant && invoice.paymentMethod !== "card")
    return (
      <div className="print:[&_header]:hidden print:[&_footer]:hidden">
        <CommerceLayout>
          <main className="commerce-design print:max-w-none print:p-0">
            <InvoiceBuyerFlow key={invoice.id} invoice={invoice} />
          </main>
        </CommerceLayout>
      </div>
    );
  return (
    <div className="print:[&_header]:hidden print:[&_footer]:hidden">
      <CommerceLayout>
        <main className="commerce-design print:max-w-none print:p-0">
         <div className="mb-6 flex flex-nowrap items-center justify-between gap-2 print:hidden sm:gap-4">
  <Link
    to={
      invoice
        ? invoice.isMerchant
          ? "/seller/orders"
          : `/orders/${invoice.orderId}`
        : "/chat"
    }
    className="shrink-0 whitespace-nowrap text-[10px] sm:text-xs"
  >
    ‹ BACK TO ORDER
  </Link>

  <div className="flex min-w-0 flex-nowrap justify-end gap-2 sm:gap-3">
    <button
      onClick={() => window.print()}
      className="flex min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border border-gray-200 px-3 py-2 text-xs sm:gap-2 sm:px-4 sm:text-sm"
    >
      <Printer size={14} className="shrink-0 sm:h-4 sm:w-4" />
      <span className="truncate">
        <span className="sm:hidden">Print</span>
        <span className="hidden sm:inline">Print Invoice</span>
      </span>
    </button>

    <button
      onClick={() => invoice && downloadInvoicePdf(invoice)}
      className="flex min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-[#22b162] px-3 py-2 text-xs font-semibold text-white sm:gap-2 sm:px-4 sm:py-3"
    >
      <Download size={14} className="shrink-0 sm:h-4 sm:w-4" />
      <span className="truncate">
        <span className="sm:hidden">PDF</span>
        <span className="hidden sm:inline">Download PDF</span>
      </span>
    </button>
  </div>
</div>

{!ready || query.isLoading || (query.isFetching && !invoice) ? (
  <LoadingSkeleton label="Loading invoice" />
) : query.isError || !invoice ? (
  <div
    role="alert"
    className="rounded-2xl border border-gray-100 p-6 text-sm text-gray-500 sm:p-8"
  >
    Invoice unavailable. Sign in to the account associated with this
    invoice, or use your guest invoice link.
    <button
      onClick={() => query.refetch()}
      className="ml-2 whitespace-nowrap text-[#21b163]"
    >
      Try again
    </button>
  </div>
) : (
            <>
              <InvoiceDocument invoice={invoice} />
              {invoice.walletPaymentAvailable && !invoice.isMerchant && (
                <div className="commerce-center-actions print:hidden">
                  <Link
                    to={`/checkout/wallet/${invoice.orderId}`}
                    className="commerce-primary"
                  >
                    Pay from Wallet · {formatNaira(invoice.walletPaymentTotal)}
                  </Link>
                </div>
              )}
              {invoice.status !== "VOID" && invoice.status !== "PAID" && (
                <section className="mt-6 rounded-2xl border border-gray-100 p-6 print:hidden">
                  {invoice.isMerchant ? (
                    <>
                      <h2 className="text-base font-semibold">
                        Confirm the buyer’s payment
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-gray-500">
                        Verify the credit in your bank account before issuing a
                        receipt.
                      </p>
                      {invoice.reports.map((item) => (
                        <div
                          key={item.id}
                          className="mt-4 rounded-xl bg-gray-50 p-4 text-xs"
                        >
                          <p className="font-semibold">
                            {item.reference} · {item.status}
                          </p>
                          {item.remitterName && (
                            <p className="mt-2">
                              Remitter: {item.remitterName}
                            </p>
                          )}
                          {item.transferAmount != null && (
                            <p className="mt-1">
                              Reported amount:{" "}
                              {formatNaira(item.transferAmount)}
                            </p>
                          )}
                          <TransferEvidence
                            invoiceId={invoiceId}
                            files={item.evidence ?? []}
                          />
                          {item.note && (
                            <p className="mt-2 text-gray-500">{item.note}</p>
                          )}
                          {item.reviewNote && (
                            <p className="mt-2 text-red-500">
                              {item.reviewNote}
                            </p>
                          )}
                          {item.status === "PENDING" && (
                            <button
                              onClick={() => setRejectingId(item.id)}
                              className="mt-3 text-red-500"
                            >
                              Transfer not received
                            </button>
                          )}
                        </div>
                      ))}
                      {rejectingId && (
                        <div className="mt-4">
                          <label className="text-xs text-gray-500">
                            Reason
                            <textarea
                              value={rejectionNote}
                              onChange={(e) => setRejectionNote(e.target.value)}
                              className="mt-2 w-full rounded-lg border border-gray-200 p-3 text-sm"
                              maxLength={500}
                            />
                          </label>
                          <button
                            disabled={
                              rejecting || rejectionNote.trim().length < 2
                            }
                            onClick={() =>
                              void action(async () => {
                                await reject({
                                  id: invoiceId,
                                  reportId: rejectingId,
                                  note: rejectionNote,
                                }).unwrap();
                                setRejectingId(null);
                              })
                            }
                            className="mt-2 text-sm text-red-500"
                          >
                            Send response
                          </button>
                        </div>
                      )}
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          disabled={confirming}
                          onClick={() => setDialog(true)}
                          className="rounded-full bg-[#21b163] px-6 py-3 text-sm font-semibold text-white"
                        >
                          Money received
                        </button>
                        <button
                          disabled={cancelling}
                          onClick={() =>
                            void action(() => cancel(invoiceId).unwrap())
                          }
                          className="rounded-full border border-gray-200 px-6 py-3 text-sm"
                        >
                          Cancel unpaid invoice
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="text-base font-semibold">
                        Already transferred?
                      </h2>
                      <p className="mt-2 text-sm text-gray-500">
                        Attach your transfer receipt or enter a bank transaction
                        reference.
                      </p>
                      <form
                        className="mt-4 space-y-3"
                        onSubmit={(e) => {
                          e.preventDefault();
                          void action(() =>
                            report({
                              id: invoiceId,
                              requestId: reportRequestId(),
                              reference,
                              note,
                              evidence,
                            }).unwrap(),
                          );
                        }}
                      >
                        <label className="block text-xs text-gray-500">
                          Transfer reference (optional)
                          <input
                            maxLength={120}
                            value={reference}
                            onChange={(e) => setReference(e.target.value)}
                            className="mt-2 block w-full rounded-lg border border-gray-200 p-3 text-sm"
                          />
                        </label>
                        <label className="block text-xs text-gray-500">
                          Transfer evidence (image or PDF)
                          <input
                            type="file"
                            multiple
                            accept="image/png,image/jpeg,image/webp,application/pdf"
                            disabled={reporting}
                            onChange={(event) => {
                              const files = Array.from(
                                event.target.files ?? [],
                              );
                              if (
                                files.length > 3 ||
                                files.some(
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
                                setEvidence([]);
                                return;
                              }
                              setError("");
                              setEvidence(files);
                            }}
                            className="mt-2 block w-full rounded-lg border border-gray-200 p-3"
                          />
                        </label>
                        <label className="block text-xs text-gray-500">
                          Optional note
                          <textarea
                            maxLength={500}
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            className="mt-2 block w-full rounded-lg border border-gray-200 p-3 text-sm"
                          />
                        </label>
                        <button
                          disabled={
                            reporting ||
                            (!reference.trim() && !evidence.length) ||
                            invoice.status === "PAYMENT_REPORTED" ||
                            invoice.paymentMethod === "card"
                          }
                          className="rounded-full bg-[#21b163] px-6 py-3 text-sm font-semibold text-white disabled:opacity-40"
                        >
                          {reporting
                            ? "Sending…"
                            : invoice.status === "PAYMENT_REPORTED"
                              ? "Waiting for merchant"
                              : "I’ve transferred"}
                        </button>
                      </form>
                      {invoice.secureCheckoutAvailable &&
                        invoice.status === "OPEN" && (
                          <button
                            disabled={opening}
                            onClick={() =>
                              void action(async () => {
                                const { url } =
                                  await secure(invoiceId).unwrap();
                                const target = new URL(url);
                                if (
                                  target.protocol !== "https:" ||
                                  target.hostname !== "checkout.paystack.com"
                                )
                                  throw new Error("Invalid payment URL");
                                window.location.assign(url);
                              })
                            }
                            className="mt-4 text-sm font-semibold text-[#21b163]"
                          >
                            Pay through the merchant’s secure checkout
                          </button>
                        )}
                      {invoice.paymentMethod === "card" && (
                        <button
                          disabled={verifying}
                          onClick={() =>
                            void action(() => verify(invoiceId).unwrap())
                          }
                          className="ml-3 mt-4 text-sm text-[#21b163]"
                        >
                          Verify secure payment
                        </button>
                      )}
                    </>
                  )}
                </section>
              )}
              {invoice.status === "VOID" && invoice.isMerchant && (
                <button
                  onClick={() => setDialog(true)}
                  className="mt-5 text-sm font-semibold text-[#21b163] print:hidden"
                >
                  Record payment received against this cancelled invoice
                </button>
              )}
              {invoice.status === "PAID" && (
                <button
                  onClick={() => invoice && downloadInvoicePdf(invoice)}
                  className="mt-6 rounded-full bg-[#21b163] px-6 py-3 text-sm font-semibold text-white print:hidden"
                >
                  Save receipt as PDF
                </button>
              )}
              {invoiceToken(invoiceId) && (
                <p className="mt-4 text-xs text-gray-500 print:hidden">
                  Keep your guest invoice link to return to your receipt.
                  <button
                    onClick={() =>
                      void action(() =>
                        navigator.clipboard.writeText(
                          `${window.location.origin}/invoices/${invoiceId}#token=${invoiceToken(invoiceId)}`,
                        ),
                      )
                    }
                    className="ml-2 font-semibold text-[#21b163]"
                  >
                    Copy guest invoice link
                  </button>
                </p>
              )}
            </>
          )}
          {error && (
            <p role="alert" className="mt-5 text-sm text-red-500 print:hidden">
              {error}
            </p>
          )}
          {dialog && invoice && (
            <ConfirmDialog
              amount={invoice.total}
              busy={confirming}
              onClose={() => setDialog(false)}
              onConfirm={(value) =>
                void action(async () => {
                  await confirm({
                    id: invoiceId,
                    reference: value,
                    received: true,
                  }).unwrap();
                  setDialog(false);
                })
              }
            />
          )}
        </main>
      </CommerceLayout>
    </div>
  );
}
