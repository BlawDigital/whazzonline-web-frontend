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
      const result = await fetch(
        `${import.meta.env.VITE_API_URL?.replace(/\/$/, "") || ""}${path}`,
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
    <main className="seller-container order-action-page">
      <OrderHeading to="/seller/support">Merchant Support</OrderHeading>
      <OrderError error={state.error || error} retry={state.reload} />
      {ticket ? (
        <>
          <section className="order-panel order-ticket-heading">
            <h2>{ticket.subject}</h2>
            <p>
              {ticket.category} · {ticket.status}
            </p>
            {ticket.orderId && (
              <Link to={`/seller/orders/${ticket.orderId}`}>View Order</Link>
            )}
          </section>
          <section
            className="order-panel order-support-messages"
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
            className="order-panel order-support-form"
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
              className="seller-button primary"
              disabled={busy || (!text.trim() && !files.length)}
            >
              {busy ? "Sending…" : "Send Message"}
            </button>
          </form>
        </>
      ) : (
        !state.error && <p role="status">Loading support conversation…</p>
      )}
    </main>
  );
}
