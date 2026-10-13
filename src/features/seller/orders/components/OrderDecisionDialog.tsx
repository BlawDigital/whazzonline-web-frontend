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
      className="order-dialog"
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
        <div className="order-decision-success" role="status">
          <span className={`decision-check ${decision}`}>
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
            <div className="order-confirm-copy">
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
              <fieldset className="order-options" disabled={busy}>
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
              <label className="order-comments">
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
          <div className="order-decision-actions">
            <button
              disabled={busy}
              className="seller-button secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              disabled={busy}
              className={`seller-button ${decision === "reject" ? "danger" : "primary"}`}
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
