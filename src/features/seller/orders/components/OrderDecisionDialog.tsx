import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { sellerRequest } from "../../api/sellerApi";
import type { SellerOrder } from "../types";
import { OrderError } from "./OrderShared";
export function OrderDecisionDialog({
  decision,
  order,
  token,
  onClose,
  onSaved,
}: {
  decision: "accept" | "reject";
  order: SellerOrder;
  token: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("Out of stock");
  const [comments, setComments] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await sellerRequest(
        `/seller/orders/${order.id}/${decision}`,
        token,
        "POST",
        decision === "reject"
          ? {
              reason: `${reason}${comments.trim() ? `: ${comments.trim()}` : ""}`,
            }
          : undefined,
      );
      setSaved(true);
      onSaved();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to update this order.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      className="fixed inset-0 m-auto h-fit max-h-[calc(100dvh-32px)] max-w-[calc(100vw-32px)] order-dialog fixed m-auto [border:0] rounded-[18px] p-[20px] w-[480px] [max-width:calc(100%_-_32px)] overflow-auto [color:#222] [font-family:Poppins,_sans-serif] [&::backdrop]:[background:#0007] [&_header]:flex [&_header]:justify-between [&_header]:items-center [&_header]:[margin:0_0_24px] [&_h2]:text-[18px] [&_h2]:font-medium [&_h2]:m-[0] [&_header_button]:grid [&_header_button]:place-items-center [&_header_button]:[background:none] [&_>_p]:[color:#999] [&_>_p]:text-[14px] [&_>_p]:[margin:0_0_16px] [&_.order-options]:mb-[24px] [&_.order-decision-actions]:gap-[48px] [&_.danger]:[background:#e82e35] [&_.danger]:[color:white] [&_.danger]:[border-color:#e82e35] max-[600px]:[&_.order-decision-actions]:gap-[16px]  "
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
      aria-labelledby="order-dialog-title"
    >
      <header>
        <h2 id="order-dialog-title">
          {!saved && decision === "reject" ? "Category" : "Confirmation"}
        </h2>
        <button disabled={busy} onClick={onClose} aria-label="Close dialog">
          <X size={22} />
        </button>
      </header>
      {saved ? (
        <div
          className="order-decision-success [&_h3]:text-[23px] [&_h3]:font-medium [&_h3]:mb-[8px] [&_p]:[color:#999] [&_p]:leading-[1.5] [&_p]:text-[14px] [&_p]:max-w-[310px] [&_p]:m-[auto] text-center [padding:0_0_4px]"
          role="status"
        >
          <span
            className={`decision-check grid place-items-center [margin:0_auto_40px] w-[118px] h-[118px] rounded-[50%] [color:white] [border:4px_solid_#33da78] [background:#22b162] [&.reject]:[background:#e82e35] [&.reject]:[border-color:#ffc5ce] ${decision}`}
          >
            <Check size={35} />
          </span>
          <h3>Order {decision === "accept" ? "Accepted" : "Rejected"}</h3>
          <p>
            The order has been {decision === "accept" ? "accepted" : "rejected"}
            . The customer will be notified.
          </p>
        </div>
      ) : (
        <>
          {decision === "accept" ? (
            <div className="order-confirm-copy text-center [margin:12px_0_30px] [&_h3]:text-[23px] [&_h3]:font-medium [&_h3]:mb-[8px] [&_p]:[color:#999] [&_p]:leading-[1.5] [&_p]:text-[14px]">
              <h3>Accept Order</h3>
              <p>
                Are you sure you want to accept this order?
                <br />
                This action will notify the customer.
              </p>
            </div>
          ) : (
            <>
              <p>Please select a reason for rejection</p>
              <fieldset
                className="order-options [border:0] m-[0] p-[0] grid gap-[8px] [&_label]:flex [&_label]:gap-[12px] [&_label]:items-center [&_label]:[border:1px_solid_#f0f0f0] [&_label]:rounded-[10px] [&_label]:min-h-[44px] [&_label]:[padding:10px_16px] [&_label]:text-[13px] [&_label]:cursor-pointer [&_label.selected]:[background:#f8f8f8] [&_label.selected]:[border-color:#f8f8f8] [&_input]:[accent-color:#22b162] [&_input]:shrink-0 [&_label:has(input:focus-visible)]:[outline:2px_solid_#22b162] [&_label:has(input:focus-visible)]:[outline-offset:2px]"
                disabled={busy}
              >
                <legend className="sr-only">Rejection reason</legend>
                {[
                  "Out of stock",
                  "Delivery area not covered",
                  "Price mismatch",
                  "Other",
                ].map((value) => (
                  <label
                    key={value}
                    className={reason === value ? "selected" : ""}
                  >
                    <input
                      type="radio"
                      name="rejection"
                      value={value}
                      checked={reason === value}
                      onChange={() => setReason(value)}
                    />
                    {value}
                  </label>
                ))}
              </fieldset>
              <label className="order-comments text-[12px] [color:#999] block [&_textarea]:block [&_textarea]:[border:0] [&_textarea]:resize-y [&_textarea]:[background:#f8f8f8] [&_textarea]:w-[100%] [&_textarea]:min-h-[100px] [&_textarea]:rounded-[10px] [&_textarea]:mt-[12px] [&_textarea]:p-[12px] [&_textarea]:text-[12px] [&_textarea]:[color:#333]">
                Additional Comments (Optional)
                <textarea
                  disabled={busy}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  maxLength={750}
                  placeholder="Provide more details..."
                />
              </label>
            </>
          )}
          <OrderError error={error} />
          <div className="order-decision-actions flex gap-[50px] justify-center [margin:24px_0_0] [&_.seller-button]:min-w-[170px] [&_.seller-button]:rounded-[5px] [&_.seller-button]:[border:1px_solid_#eaeaea] [&_.primary]:[border-color:#22b162] max-[600px]:gap-[16px] max-[600px]:[&_.seller-button]:min-w-0 max-[600px]:[&_.seller-button]:[flex:1] max-[600px]:[&_.seller-button]:text-[13px]">
            <button
              disabled={busy}
              className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              disabled={busy}
              className={`seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] ${decision === "reject" ? "danger" : "primary"}`}
              onClick={() => void confirm()}
            >
              {busy ? "Saving…" : "Confirm"}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
}
