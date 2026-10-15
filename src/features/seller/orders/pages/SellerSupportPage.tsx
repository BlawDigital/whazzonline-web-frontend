import { LoadingSkeleton } from "../../../../shared/components/LoadingSkeleton";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSellerResource } from "../useSellerResource";
import type { SellerOrder, SupportTicket } from "../types";
import { sellerRequest } from "../../api/sellerApi";
import { OrderError, OrderHeading } from "../components/OrderShared";
import { orderDate } from "../orderPresentation";
export default function SellerSupportPage() {
  const state = useSellerResource<{
    tickets: SupportTicket[];
    total: number;
  }>("/seller/support/tickets?limit=100");
  const contact = useSellerResource<{
    phone?: string;
    email?: string;
  }>("/seller/support/contact", 60000);
  const orders = useSellerResource<{
    orders: SellerOrder[];
  }>("/seller/orders", 60000);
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
    <main className="seller-container max-w-[1440px] w-[88.4%] m-[auto] max-[800px]:w-[92%] order-action-page pt-[36px] pb-[54px] [color:#202020] text-[14px] [&_button:disabled]:cursor-default [&_button:disabled]:[background:#fff] [&_button:disabled]:[color:#aaa] [&_button:disabled]:[opacity:1] [&_button:disabled]:[border-color:#eaeaea] max-[600px]:pt-[24px] max-[600px]:pb-[36px] [&_.seller-button.primary]:[background:#22b162] [&_.seller-button.primary]:[color:white] [&_.seller-button.primary]:[border:1px_solid_#22b162] [&_.seller-button.secondary]:[background:white] [&_.seller-button.secondary]:[color:#252525] [&_.seller-button.secondary]:[border:1px_solid_#eee]">
      <OrderHeading>Merchant Support</OrderHeading>
      <OrderError
        error={error || state.error || contact.error}
        retry={() => {
          state.reload();
          contact.reload();
        }}
      />
      <p className="order-support-intro [color:#777]">
        Contact our support team about an older order, dispute, or refund
        request.
      </p>
      {contact.data && (
        <div className="order-support-contact flex gap-[20px] [color:#22b162] [margin:16px_0]">
          {contact.data.phone && (
            <a href={`tel:${contact.data.phone}`}>Call Support</a>
          )}
          {contact.data.email && (
            <a href={`mailto:${contact.data.email}`}>Email Support</a>
          )}
        </div>
      )}
      <form
        className="order-panel [border:1px_solid_#efefef] rounded-[18px] p-[18px] [background:white] [&_h2]:text-[15px] [&_h2]:font-medium [&_h2]:[margin:0_0_20px] order-support-form max-w-[780px] grid gap-[22px] [margin:28px_0] [&_label]:grid [&_label]:gap-[10px] [&_label]:text-[13px] [&_label]:[color:#666] [&_input]:[background:#f8f8f8] [&_input]:[border:1px_solid_#eee] [&_input]:p-[12px] [&_input]:rounded-[8px] [&_input]:w-[100%] [&_input]:min-w-0 [&_input]:[color:#333] [&_select]:[background:#f8f8f8] [&_select]:[border:1px_solid_#eee] [&_select]:p-[12px] [&_select]:rounded-[8px] [&_select]:w-[100%] [&_select]:min-w-0 [&_select]:[color:#333] [&_textarea]:[background:#f8f8f8] [&_textarea]:[border:1px_solid_#eee] [&_textarea]:p-[12px] [&_textarea]:rounded-[8px] [&_textarea]:w-[100%] [&_textarea]:min-w-0 [&_textarea]:[color:#333] [&_textarea]:min-h-[140px] [&_textarea]:resize-y [&_.seller-button]:[justify-self:start] [&_.seller-button]:min-w-[200px]"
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
          className="seller-button inline-flex items-center justify-center gap-[9px] rounded-[999px] min-h-[48px] [padding:12px_28px] text-center text-[14px] leading-[1.5] [&.green]:[background:#22b162] [&.green]:[color:white] [&.dark]:[background:#1e1e1e] [&.dark]:[color:white] [&.button-outline]:[border:1px_solid_#d0d0d0] [&.button-outline]:[background:transparent] [&.subtle]:[background:#f4f4f4] max-[800px]:min-h-[44px] primary"
          disabled={busy || !subject.trim() || !text.trim()}
        >
          {busy ? "Sending…" : "Contact Support"}
        </button>
      </form>
      <section className="order-support-tickets max-w-[780px] mt-[36px] [&_h2]:text-[18px] [&_h2]:font-medium [&_h2]:mb-[16px] [&_>_a]:[border:1px_solid_#eee] [&_>_a]:rounded-[12px] [&_>_a]:p-[18px] [&_>_a]:grid [&_>_a]:[grid-template-columns:1fr_auto] [&_>_a]:gap-[8px] [&_>_a]:mb-[12px] [&_small]:[color:#999] [&_span]:[text-transform:capitalize] [&_span]:[color:#22b162] max-[600px]:[&_>_a]:[grid-template-columns:minmax(0,_1fr)_auto]">
        <h2>Your support conversations</h2>
        {state.loading && !state.data && (
          <LoadingSkeleton label="Loading support" />
        )}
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
