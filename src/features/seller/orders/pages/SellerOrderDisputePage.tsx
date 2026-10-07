import { useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSellerOrder } from "../useSellerResource";
import { sellerRequest } from "../../api/sellerApi";
import {
  OrderBreadcrumb,
  OrderError,
  OrderHeading,
} from "../components/OrderShared";
export default function SellerOrderDisputePage() {
  const { orderId = "" } = useParams();
  const navigate = useNavigate();
  const state = useSellerOrder(orderId);
  const [reason, setReason] = useState("Delivery issue");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const form = new FormData();
    form.append("reason", reason);
    form.append("description", description.trim());
    files.forEach((file) => form.append("evidence", file));
    try {
      const result = await sellerRequest<{ supportTicketId: string }>(
        `/seller/orders/${orderId}/disputes`,
        state.token,
        "POST",
        form,
      );
      navigate(`/seller/support/${result.supportTicketId}`);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to report this dispute.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="seller-container order-action-page">
      <OrderHeading to={`/seller/orders/${orderId}`}>
        Report Dispute
      </OrderHeading>
      <OrderError error={state.error || error} retry={state.reload} />
      {state.data ? (
        <>
          <OrderBreadcrumb order={state.data} label="REPORT DISPUTE" />
          <form
            className="order-panel order-support-form"
            onSubmit={(e) => void submit(e)}
          >
            <label>
              Reason
              <select
                disabled={busy}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                {[
                  "Delivery issue",
                  "Customer issue",
                  "Payment issue",
                  "Other",
                ].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label>
              Describe the issue
              <textarea
                disabled={busy}
                required
                minLength={3}
                maxLength={4000}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell our support team what happened…"
              />
            </label>
            <label>
              Evidence (optional)
              <input
                disabled={busy}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const chosen = Array.from(e.target.files || []);
                  if (
                    chosen.length > 5 ||
                    chosen.some((file) => file.size > 8 * 1024 * 1024)
                  ) {
                    setError(
                      "Choose up to five images, each smaller than 8 MB.",
                    );
                    e.target.value = "";
                    setFiles([]);
                  } else {
                    setFiles(chosen);
                    setError("");
                  }
                }}
              />
            </label>
            <button
              className="seller-button primary"
              disabled={busy || description.trim().length < 3}
            >
              {busy ? "Submitting…" : "Report Dispute"}
            </button>
          </form>
        </>
      ) : (
        !state.error && <p role="status">Loading order…</p>
      )}
    </main>
  );
}
