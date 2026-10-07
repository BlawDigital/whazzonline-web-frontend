import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSellerResource } from "../useSellerResource";
import type { SellerOrder, SupportTicket } from "../types";
import { sellerRequest } from "../../api/sellerApi";
import { OrderError, OrderHeading } from "../components/OrderShared";
import { orderDate } from "../orderPresentation";
export default function SellerSupportPage() {
  const state = useSellerResource<{ tickets: SupportTicket[]; total: number }>(
    "/seller/support/tickets?limit=100",
  );
  const contact = useSellerResource<{ phone?: string; email?: string }>(
    "/seller/support/contact",
    60000,
  );
  const orders = useSellerResource<{ orders: SellerOrder[] }>(
    "/seller/orders",
    60000,
  );
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const [orderId, setOrderId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const ticket = await sellerRequest<SupportTicket>(
        "/seller/support/tickets",
        state.token,
        "POST",
        {
          category: "Order support",
          subject: subject.trim(),
          text: text.trim(),
          ...(orderId ? { orderId } : {}),
        },
      );
      navigate(`/seller/support/${ticket.id}`);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to contact support.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="seller-container order-action-page">
      <OrderHeading>Merchant Support</OrderHeading>
      <OrderError
        error={error || state.error || contact.error}
        retry={() => {
          state.reload();
          contact.reload();
        }}
      />
      <p className="order-support-intro">
        Contact our support team about an older order, dispute, or refund
        request.
      </p>
      {contact.data && (
        <div className="order-support-contact">
          {contact.data.phone && (
            <a href={`tel:${contact.data.phone}`}>Call Support</a>
          )}
          {contact.data.email && (
            <a href={`mailto:${contact.data.email}`}>Email Support</a>
          )}
        </div>
      )}
      <form
        className="order-panel order-support-form"
        onSubmit={(e) => void submit(e)}
      >
        <h2>Start a support conversation</h2>
        <label>
          Order (optional)
          <select
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            disabled={busy}
          >
            <option value="">General support</option>
            {orders.data?.orders.map((order) => (
              <option key={order.id} value={order.id}>
                Order #{order.displayId} · {order.customer.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Subject
          <input
            disabled={busy}
            required
            maxLength={160}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </label>
        <label>
          Message
          <textarea
            disabled={busy}
            required
            maxLength={4000}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </label>
        <button
          className="seller-button primary"
          disabled={busy || !subject.trim() || !text.trim()}
        >
          {busy ? "Sending…" : "Contact Support"}
        </button>
      </form>
      <section className="order-support-tickets">
        <h2>Your support conversations</h2>
        {state.loading && !state.data && <p role="status">Loading support…</p>}
        {state.data?.tickets.map((ticket) => (
          <Link key={ticket.id} to={`/seller/support/${ticket.id}`}>
            <strong>{ticket.subject}</strong>
            <span>{ticket.status}</span>
            <small>{orderDate(ticket.updatedAt)}</small>
          </Link>
        ))}
        {state.data && !state.data.tickets.length && (
          <p>You haven’t contacted support yet.</p>
        )}
      </section>
    </main>
  );
}
