import { apiFetch } from "../../../../core/api/apiFetch";
import { API_BASE_URL } from "../../../../core/api/config";
import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { useSellerResource } from "../useSellerResource";
import type { SupportTicket } from "../types";
import { sellerRequest } from "../../api/sellerApi";
import { OrderError, OrderHeading } from "../components/OrderShared";
import { orderDate } from "../orderPresentation";
export default function SellerSupportTicketPage() {
  const { ticketId = "" } = useParams();
  const state = useSellerResource<SupportTicket>(
    `/seller/support/tickets/${ticketId}`,
    10000,
  );
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ticket = state.data;
  async function send(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    const form = new FormData();
    form.append("text", text.trim());
    files.forEach((file) => form.append("attachments", file));
    try {
      await sellerRequest(
        `/seller/support/tickets/${ticketId}/messages`,
        state.token,
        "POST",
        form,
      );
      setText("");
      setFiles([]);
      state.reload();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to send your message.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function download(path: string, name: string) {
    setError("");
    try {
      const result = await apiFetch(
        `${API_BASE_URL}${path}`,
        { headers: { Authorization: `Bearer ${state.token}` } },
      );
      if (!result.ok) throw new Error("Unable to download the attachment.");
      const url = URL.createObjectURL(await result.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to download the attachment.",
      );
    }
  }
  return (
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] order-action-page pt-[36px] pb-[54px] [color:#202020] text-[14px] [&_button:disabled]:cursor-default [&_button:disabled]:[background:#fff] [&_button:disabled]:[color:#aaa] [&_button:disabled]:[opacity:1] [&_button:disabled]:[border-color:#eaeaea] max-[600px]:pt-[24px] max-[600px]:pb-[36px] [&_.seller-button.primary]:[background:#22b162] [&_.seller-button.primary]:[color:white] [&_.seller-button.primary]:[border:1px_solid_#22b162] [&_.seller-button.secondary]:[background:white] [&_.seller-button.secondary]:[color:#252525] [&_.seller-button.secondary]:[border:1px_solid_#eee]">
      <OrderHeading to="/seller/support">Merchant Support</OrderHeading>
      <OrderError error={state.error || error} retry={state.reload} />
      {ticket ? (
        <>
          <section className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-ticket-heading max-w-[780px] mb-[20px] [&_p]:[color:#777] [&_p]:mb-[12px] [&_a]:[color:#22b162]">
            <h2>{ticket.subject}</h2>
            <p>
              {ticket.category} · {ticket.status}
            </p>
            {ticket.orderId && (
              <Link to={`/seller/orders/${ticket.orderId}`}>View Order</Link>
            )}
          </section>
          <section
            className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-support-messages max-w-[780px] mb-[20px] flex flex-col gap-[15px] [&_article]:max-w-[90%] [&_article]:[padding:12px_16px] [&_article]:rounded-[14px] [&_article]:[background:#f7f7f7] [&_article]:[align-self:start] [&_article.outgoing]:[align-self:end] [&_article.outgoing]:[background:#f3faf6] [&_p]:whitespace-pre-wrap [&_p]:[overflow-wrap:anywhere] [&_p]:[color:#666] [&_p]:[margin:5px_0_8px] [&_strong]:text-[12px] [&_small]:block [&_small]:text-[11px] [&_small]:[color:#999] [&_button]:block [&_button]:[color:#16844a] [&_button]:underline [&_button]:[margin:5px_0] [&_button]:[overflow-wrap:anywhere]"
            aria-label="Support messages"
          >
            {ticket.messages?.map((message) => (
              <article key={message.id} className={message.direction}>
                <strong>{message.senderName}</strong>
                <p>{message.text}</p>
                {message.attachments.map((file) => (
                  <button
                    key={file.id}
                    onClick={() => void download(file.url, file.name)}
                  >
                    {file.name}
                  </button>
                ))}
                <small>{orderDate(message.createdAt)}</small>
              </article>
            ))}
            {!ticket.messages?.length && (
              <p>Your support conversation is ready. Send a message below.</p>
            )}
          </section>
          <form
            onSubmit={(e) => void send(e)}
            className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-support-form max-w-[780px] grid gap-[22px] [margin:28px_0] [&_label]:grid [&_label]:gap-[10px] [&_label]:text-[13px] [&_label]:[color:#666] [&_input]:[background:#f8f8f8] [&_input]:[border:1px_solid_#eee] [&_input]:p-[12px] [&_input]:rounded-[8px] [&_input]:w-[100%] [&_input]:min-w-0 [&_input]:[color:#333] [&_select]:[background:#f8f8f8] [&_select]:[border:1px_solid_#eee] [&_select]:p-[12px] [&_select]:rounded-[8px] [&_select]:w-[100%] [&_select]:min-w-0 [&_select]:[color:#333] [&_textarea]:[background:#f8f8f8] [&_textarea]:[border:1px_solid_#eee] [&_textarea]:p-[12px] [&_textarea]:rounded-[8px] [&_textarea]:w-[100%] [&_textarea]:min-w-0 [&_textarea]:[color:#333] [&_textarea]:min-h-[140px] [&_textarea]:resize-y [&_.seller-button]:[justify-self:start] [&_.seller-button]:min-w-[200px]"
          >
            <label>
              Reply
              <textarea
                required={!files.length}
                disabled={busy}
                maxLength={4000}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            </label>
            <label>
              Attachments (optional)
              <input
                key={files.length ? "files" : "empty"}
                type="file"
                disabled={busy}
                multiple
                onChange={(e) => {
                  const chosen = Array.from(e.target.files || []);
                  if (chosen.length > 3) {
                    setError("Choose up to three attachments.");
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
              disabled={busy || (!text.trim() && !files.length)}
            >
              {busy ? "Sending…" : "Send Message"}
            </button>
          </form>
        </>
      ) : (
        !state.error && <LoadingSkeleton label="Loading support conversation" />
      )}
    </main>
  );
}
