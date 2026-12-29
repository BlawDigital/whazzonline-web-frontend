// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  useGetAdminSupportTicketQuery,
  useGetAdminSupportTicketsQuery,
  useSendAdminSupportMessageMutation,
  useSetAdminSupportStatusMutation,
} from '../../api/coreSupportApi';
import { SupportPage } from './SupportPage';

vi.mock('../../api/coreSupportApi', () => ({
  useGetAdminSupportTicketQuery: vi.fn(),
  useGetAdminSupportTicketsQuery: vi.fn(),
  useSendAdminSupportMessageMutation: vi.fn(),
  useSetAdminSupportStatusMutation: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('SupportPage', () => {
  it('opens the ticket selected by the support history deep link', () => {
    vi.mocked(useGetAdminSupportTicketsQuery).mockReturnValue({
      data: { tickets: [] },
      isLoading: false,
      isError: false,
    } as never);
    vi.mocked(useGetAdminSupportTicketQuery).mockReturnValue({
      data: {
        id: 'ticket-1',
        subject: 'Order question',
        category: 'order',
        status: 'open',
        ownerUserId: 'buyer-1',
        messages: [],
      },
      isLoading: false,
      isError: false,
    } as never);
    vi.mocked(useSendAdminSupportMessageMutation).mockReturnValue([
      vi.fn(),
      { isLoading: false },
    ] as never);
    vi.mocked(useSetAdminSupportStatusMutation).mockReturnValue([
      vi.fn(),
      { isLoading: false },
    ] as never);

    render(
      <MemoryRouter initialEntries={['/admin/support?ticketId=ticket-1']}>
        <Routes>
          <Route path="/admin/support" element={<SupportPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(useGetAdminSupportTicketQuery).toHaveBeenCalledWith(
      'ticket-1',
      { skip: false },
    );
    expect(screen.getByRole('heading', { name: 'Order question' })).toBeTruthy();
  });
});
