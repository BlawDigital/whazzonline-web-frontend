// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  useContactAdminUserMutation,
  useGetAdminAccessQuery,
  useGetPurchaserAnalyticsQuery,
  useGetUserAnalyticsQuery,
  useCreateAdminUserNoteMutation,
  useDeleteAdminUserNoteMutation,
  useGetAdminUserActivityQuery,
  useGetAdminUserAuditQuery,
  useGetAdminUserNotesQuery,
  useGetAdminUserOrdersQuery,
  useGetAdminUserQuery,
  useGetAdminUserReferralsQuery,
  useGetAdminUserSupportTicketsQuery,
  useGetAdminUsersQuery,
  useSetAdminUserStatusMutation,
  useUpdateAdminUserNoteMutation,
} from '../../api/adminApi';
import { useGetCurrentUserQuery } from '../../api/authApi';
import { UsersPage } from './UsersPage';

vi.mock('../../api/adminApi', () => ({
  useContactAdminUserMutation: vi.fn(),
  useGetAdminAccessQuery: vi.fn(),
  useGetPurchaserAnalyticsQuery: vi.fn(),
  useGetUserAnalyticsQuery: vi.fn(),
  useCreateAdminUserNoteMutation: vi.fn(),
  useDeleteAdminUserNoteMutation: vi.fn(),
  useGetAdminUserActivityQuery: vi.fn(),
  useGetAdminUserAuditQuery: vi.fn(),
  useGetAdminUserNotesQuery: vi.fn(),
  useGetAdminUserOrdersQuery: vi.fn(),
  useGetAdminUserQuery: vi.fn(),
  useGetAdminUserReferralsQuery: vi.fn(),
  useGetAdminUserSupportTicketsQuery: vi.fn(),
  useGetAdminUsersQuery: vi.fn(),
  useSetAdminUserStatusMutation: vi.fn(),
  useUpdateAdminUserNoteMutation: vi.fn(),
}));

vi.mock('../../api/authApi', () => ({
  useGetCurrentUserQuery: vi.fn(),
}));

vi.mock('../../store/hooks', () => ({
  useAppDispatch: () => vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('UsersPage', () => {
  it('renders the searchable user directory without an empty profile panel', () => {
    vi.mocked(useGetAdminAccessQuery).mockReturnValue({
      data: { permissions: [] },
    } as never);
    vi.mocked(useGetPurchaserAnalyticsQuery).mockReturnValue({} as never);
    vi.mocked(useGetUserAnalyticsQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUsersQuery).mockReturnValue({
      data: {
        users: [
          {
            id: 'user-1',
            firstName: 'Alex',
            lastName: 'Buyer',
            email: 'alex@example.com',
            phone: null,
            role: 'CUSTOMER',
            registrationType: 'BUYER',
            status: 'ACTIVE',
            createdAt: '2026-12-01T10:00:00.000Z',
            city: 'Lagos',
            state: 'Lagos',
            _count: { orders: 2, referrals: 1 },
            paidOrders: 2,
            totalSpent: 8500,
          },
        ],
        total: 1,
        page: 1,
        pageSize: 25,
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never);
    vi.mocked(useGetCurrentUserQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUserQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUserOrdersQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUserSupportTicketsQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUserReferralsQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUserActivityQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUserNotesQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUserAuditQuery).mockReturnValue({} as never);
    vi.mocked(useSetAdminUserStatusMutation).mockReturnValue([vi.fn(), {}] as never);
    vi.mocked(useContactAdminUserMutation).mockReturnValue([vi.fn(), {}] as never);
    vi.mocked(useCreateAdminUserNoteMutation).mockReturnValue([vi.fn(), {}] as never);
    vi.mocked(useUpdateAdminUserNoteMutation).mockReturnValue([vi.fn(), {}] as never);
    vi.mocked(useDeleteAdminUserNoteMutation).mockReturnValue([vi.fn(), {}] as never);

    render(
      <MemoryRouter initialEntries={['/admin/users?search=Alex']}>
        <UsersPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Users' })).toBeTruthy();
    expect(
      (screen.getByRole('textbox', { name: 'Search users' }) as HTMLInputElement).value,
    ).toBe('Alex');
    expect(screen.getByText('Alex Buyer')).toBeTruthy();
    expect(screen.queryByText('Select an account to view its profile.')).toBeNull();
    expect(
      screen.getByRole('textbox', { name: 'Search users' }).closest('section')?.parentElement?.className,
    ).toContain('grid-cols-1');
  });

  it('opens a selected user as a full-page profile', async () => {
    vi.mocked(useGetAdminAccessQuery).mockReturnValue({
      data: { permissions: [] },
    } as never);
    vi.mocked(useGetPurchaserAnalyticsQuery).mockReturnValue({} as never);
    vi.mocked(useGetUserAnalyticsQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUsersQuery).mockReturnValue({
      data: {
        users: [{
          id: 'user-1',
          firstName: 'Alex',
          lastName: 'Buyer',
          email: 'alex@example.com',
          phone: null,
          role: 'CUSTOMER',
          registrationType: 'BUYER',
          status: 'ACTIVE',
          createdAt: '2026-12-01T10:00:00.000Z',
          city: 'Lagos',
          state: 'Lagos',
          _count: { orders: 2, referrals: 1 },
          paidOrders: 2,
          totalSpent: 8500,
        }],
        total: 1,
        page: 1,
        pageSize: 25,
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never);
    vi.mocked(useGetCurrentUserQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUserQuery).mockReturnValue({
      data: {
        id: 'user-1',
        firstName: 'Alex',
        lastName: 'Buyer',
        email: 'alex@example.com',
        phone: null,
        role: 'CUSTOMER',
        registrationType: 'BUYER',
        status: 'ACTIVE',
        createdAt: '2026-12-01T10:00:00.000Z',
        updatedAt: '2026-12-02T10:00:00.000Z',
        city: 'Lagos',
        state: 'Lagos',
        countryCode: 'NG',
        avatarUrl: null,
        dateOfBirth: null,
        address: null,
        isActive: true,
        isVerified: true,
        emailVerified: true,
        lastLoginAt: null,
        statusUpdatedAt: null,
        statusReason: null,
        dataCoverage: { lastLogin: false },
        wallet: { availableBalance: 0, mainBalance: 0, referralBonus: 0 },
        kpis: {
          totalOrders: 2,
          paidOrders: 2,
          cancelledOrders: 0,
          totalSpent: 8500,
          averageOrderValue: 4250,
          walletBalance: 0,
        },
        _count: { orders: 2, referrals: 1 },
        paidOrders: 2,
        totalSpent: 8500,
        referralCounts: { PENDING: 1 },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never);
    vi.mocked(useGetAdminUserOrdersQuery).mockReturnValue({
      data: {
        orders: [{
          id: 'order-1',
          createdAt: '2026-12-02T10:00:00.000Z',
          status: 'delivered',
          paymentStatus: 'paid',
          total: 2500,
          paymentMethod: 'card',
          items: [{ id: 'item-1', name: 'Recorded item', quantity: 1, unitPrice: 2500 }],
        }],
        total: 11,
        page: 1,
        pageSize: 10,
      },
      isLoading: false,
      isError: false,
    } as never);
    vi.mocked(useGetAdminUserSupportTicketsQuery).mockReturnValue({
      data: {
        tickets: [{
          id: 'ticket-1',
          subject: 'Order question',
          category: 'order',
          status: 'open',
          orderId: 'order-1',
          createdAt: '2026-12-01T10:00:00.000Z',
          updatedAt: '2026-12-02T10:00:00.000Z',
        }],
        total: 1,
        page: 1,
        pageSize: 10,
      },
      isLoading: false,
      isError: false,
    } as never);
    vi.mocked(useGetAdminUserReferralsQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUserActivityQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUserNotesQuery).mockReturnValue({} as never);
    vi.mocked(useGetAdminUserAuditQuery).mockReturnValue({} as never);
    vi.mocked(useSetAdminUserStatusMutation).mockReturnValue([vi.fn(), {}] as never);
    vi.mocked(useContactAdminUserMutation).mockReturnValue([vi.fn(), {}] as never);
    vi.mocked(useCreateAdminUserNoteMutation).mockReturnValue([vi.fn(), {}] as never);
    vi.mocked(useUpdateAdminUserNoteMutation).mockReturnValue([vi.fn(), {}] as never);
    vi.mocked(useDeleteAdminUserNoteMutation).mockReturnValue([vi.fn(), {}] as never);

    render(
      <MemoryRouter initialEntries={['/admin/users']}>
        <Routes>
          <Route path="/admin/users/:userId?" element={<UsersPage />} />
        </Routes>
      </MemoryRouter>,
    );

    screen.getByRole('button', { name: /Alex Buyer/ }).click();
    expect(await screen.findByText('Back to users')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Alex Buyer' })).toBeTruthy();
    expect(screen.queryByPlaceholderText('Search name, email, phone or ID')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Account status timeline' })).toBeTruthy();
    expect(screen.getByText('Prior status-change history is unavailable.')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Support history' })).toBeTruthy();
    expect(screen.getByText('Order question')).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Account actions' })).toBeNull();

    screen.getByRole('tab', { name: 'Orders' }).click();
    expect(await screen.findByRole('textbox', { name: 'Search orders' })).toBeTruthy();
    expect(screen.getByText('Showing 1–10 of 11 orders')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy();
  });
});
