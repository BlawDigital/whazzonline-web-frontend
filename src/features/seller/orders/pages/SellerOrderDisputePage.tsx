import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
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
      const result = await sellerRequest<{
        supportTicketId: string;
      }>(`/seller/orders/${orderId}/disputes`, state.token, "POST", form);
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
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] order-action-page pt-[36px] pb-[54px] [color:#202020] text-[14px] [&_button:disabled]:cursor-default [&_button:disabled]:[background:#fff] [&_button:disabled]:[color:#aaa] [&_button:disabled]:[opacity:1] [&_button:disabled]:[border-color:#eaeaea] max-[600px]:pt-[24px] max-[600px]:pb-[36px] [&_.seller-button.primary]:[background:#22b162] [&_.seller-button.primary]:[color:white] [&_.seller-button.primary]:[border:1px_solid_#22b162] [&_.seller-button.secondary]:[background:white] [&_.seller-button.secondary]:[color:#252525] [&_.seller-button.secondary]:[border:1px_solid_#eee]">
      <OrderHeading to={`/seller/orders/${orderId}`}>
        Report Dispute
      </OrderHeading>
      <OrderError error={state.error || error} retry={state.reload} />
      {state.data ? (
        <>
          <OrderBreadcrumb order={state.data} label="REPORT DISPUTE" />
          <form
            className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-support-form max-w-[780px] grid gap-[22px] [margin:28px_0] [&_label]:grid [&_label]:gap-[10px] [&_label]:text-[13px] [&_label]:[color:#666] [&_input]:[background:#f8f8f8] [&_input]:[border:1px_solid_#eee] [&_input]:p-[12px] [&_input]:rounded-[8px] [&_input]:w-[100%] [&_input]:min-w-0 [&_input]:[color:#333] [&_select]:[background:#f8f8f8] [&_select]:[border:1px_solid_#eee] [&_select]:p-[12px] [&_select]:rounded-[8px] [&_select]:w-[100%] [&_select]:min-w-0 [&_select]:[color:#333] [&_textarea]:[background:#f8f8f8] [&_textarea]:[border:1px_solid_#eee] [&_textarea]:p-[12px] [&_textarea]:rounded-[8px] [&_textarea]:w-[100%] [&_textarea]:min-w-0 [&_textarea]:[color:#333] [&_textarea]:min-h-[140px] [&_textarea]:resize-y [&_.seller-button]:[justify-self:start] [&_.seller-button]:min-w-[200px]"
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
              className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] primary"
              disabled={busy || description.trim().length < 3}
            >
              {busy ? "Submitting…" : "Report Dispute"}
            </button>
          </form>
        </>
      ) : (
        !state.error && <LoadingSkeleton label="Loading order" />
      )}
    </main>
  );
}
