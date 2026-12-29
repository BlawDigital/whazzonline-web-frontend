import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  useGetAdminSupportTicketQuery,
  useGetAdminSupportTicketsQuery,
  useSendAdminSupportMessageMutation,
  useSetAdminSupportStatusMutation,
} from '../../api/coreSupportApi';

export function SupportPage() {
  const [statusFilter, setStatusFilter] = useState<'open' | 'resolved'>('open');
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get('ticketId');
  const [text, setText] = useState('');
  const [feedback, setFeedback] = useState('');
  const tickets = useGetAdminSupportTicketsQuery({ status: statusFilter, page: 1, limit: 50 });
  const detail = useGetAdminSupportTicketQuery(selectedId ?? '', { skip: !selectedId });
  const [sendMessage, sendState] = useSendAdminSupportMessageMutation();
  const [setStatus, statusState] = useSetAdminSupportStatusMutation();

  async function submitMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedId) return;
    setFeedback('');
    try {
      await sendMessage({ ticketId: selectedId, text }).unwrap();
      setText('');
      setFeedback('Reply sent.');
    } catch {
      setFeedback('Could not send the reply. Check core API access and try again.');
    }
  }

  async function changeStatus(status: 'open' | 'resolved') {
    if (!selectedId) return;
    setFeedback('');
    try {
      await setStatus({ ticketId: selectedId, status }).unwrap();
      setFeedback(status === 'resolved' ? 'Ticket resolved.' : 'Ticket reopened.');
    } catch {
      setFeedback('Could not update this ticket status.');
    }
  }

  return (
    <section className="space-y-6">
      <header className="border-b border-slate-200 pb-5">
        <p className="text-sm font-medium text-emerald-700">Customer care</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-950">Support inbox</h2>
        <p className="mt-2 text-sm text-slate-600">
          Review core support tickets, reply to customers, and update ticket status.
        </p>
      </header>

      {feedback && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">{feedback}</p>}

      <div className="grid gap-5 xl:grid-cols-[minmax(18rem,0.7fr)_minmax(0,1.3fr)]">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 p-4">
            <h3 className="font-semibold">Tickets</h3>
            <select
              aria-label="Ticket status"
              className="rounded-lg border border-slate-300 px-2 py-1.5 text-sm"
              onChange={(event) => {
                const nextParams = new URLSearchParams(searchParams);
                nextParams.delete('ticketId');
                setSearchParams(nextParams, { replace: true });
                setStatusFilter(event.target.value as 'open' | 'resolved');
              }}
              value={statusFilter}
            >
              <option value="open">Open</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          {tickets.isLoading ? <p className="p-4 text-sm text-slate-600">Loading tickets…</p> :
          tickets.isError ? <p className="p-4 text-sm text-red-700" role="alert">Could not load support tickets from the core API.</p> :
          !tickets.data?.tickets.length ? <p className="p-4 text-sm text-slate-500">No {statusFilter} tickets.</p> :
          <ul className="max-h-[70vh] divide-y divide-slate-200 overflow-y-auto">
            {tickets.data.tickets.map((ticket) => (
              <li key={ticket.id}>
                <button
                  className={`w-full p-4 text-left hover:bg-slate-50 ${selectedId === ticket.id ? 'bg-emerald-50' : ''}`}
                  onClick={() => {
                    const nextParams = new URLSearchParams(searchParams);
                    nextParams.set('ticketId', ticket.id);
                    setSearchParams(nextParams, { replace: true });
                  }}
                  type="button"
                >
                  <p className="text-sm font-semibold">{ticket.subject}</p>
                  <p className="mt-1 text-xs text-slate-500">{ticket.category} · {new Date(ticket.updatedAt).toLocaleString()}</p>
                  <p className="mt-1 truncate text-xs text-slate-500">Ticket {ticket.id}{ticket.orderId ? ` · Order ${ticket.orderId}` : ''}</p>
                </button>
              </li>
            ))}
          </ul>}
        </section>

        <section className="flex min-h-96 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
          {!selectedId ? (
            <p className="m-auto p-6 text-sm text-slate-500">Select a support ticket to review it.</p>
          ) : detail.isLoading ? (
            <p className="p-6 text-sm text-slate-600">Loading conversation…</p>
          ) : detail.isError || !detail.data ? (
            <p className="p-6 text-sm text-red-700" role="alert">Could not load this support conversation.</p>
          ) : (
            <>
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 p-4">
                <div>
                  <h3 className="font-semibold">{detail.data.subject}</h3>
                  <p className="mt-1 text-xs text-slate-500">{detail.data.category} · {detail.data.status} · Customer {detail.data.ownerUserId}</p>
                </div>
                <button
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium disabled:opacity-50"
                  disabled={statusState.isLoading}
                  onClick={() => void changeStatus(detail.data.status === 'open' ? 'resolved' : 'open')}
                  type="button"
                >
                  {detail.data.status === 'open' ? 'Resolve ticket' : 'Reopen ticket'}
                </button>
              </header>
              <ol className="flex-1 space-y-3 overflow-y-auto p-4">
                {detail.data.messages.map((message) => (
                  <li className="rounded-lg bg-slate-50 p-3" key={message.id}>
                    <p className="text-xs font-semibold">{message.senderName} · {message.senderRole} · {new Date(message.createdAt).toLocaleString()}</p>
                    {message.text && <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{message.text}</p>}
                    {message.attachments.length > 0 && (
                      <p className="mt-2 text-xs text-slate-500">Attachments: {message.attachments.map((file) => file.name).join(', ')}</p>
                    )}
                  </li>
                ))}
              </ol>
              <form className="space-y-2 border-t border-slate-200 p-4" onSubmit={(event) => void submitMessage(event)}>
                <label className="sr-only" htmlFor="support-reply">Reply to support ticket</label>
                <textarea
                  className="min-h-24 w-full rounded-lg border border-slate-300 p-3 text-sm"
                  id="support-reply"
                  maxLength={4000}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="Write a reply"
                  required
                  value={text}
                />
                <button className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={sendState.isLoading || !text.trim()} type="submit">
                  {sendState.isLoading ? 'Sending…' : 'Send reply'}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </section>
  );
}
