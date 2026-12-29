// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useGetFlaggedReferralsQuery } from '../../api/adminApi';
import { FlaggedReferralsPage } from './FlaggedReferralsPage';

vi.mock('../../api/adminApi', () => ({
  useGetFlaggedReferralsQuery: vi.fn(),
}));

const query = vi.mocked(useGetFlaggedReferralsQuery);

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('FlaggedReferralsPage', () => {
  it('renders the flagged referral details for administrator investigation', () => {
    query.mockReturnValue({
      data: [
        {
          id: 'referral-1',
          createdAt: '2026-12-01T10:00:00.000Z',
          flaggedAt: '2026-12-02T10:00:00.000Z',
          flagReason: 'Shared device detected',
          refereeName: 'Taylor User',
          status: 'PENDING',
          referrer: {
            id: 'user-1',
            firstName: 'Alex',
            email: 'alex@example.com',
            phone: null,
          },
          referee: {
            id: 'user-2',
            firstName: 'Taylor',
            email: 'taylor@example.com',
            phone: null,
          },
        },
      ],
      isLoading: false,
      isError: false,
      isFetching: false,
      refetch: vi.fn(),
    } as ReturnType<typeof useGetFlaggedReferralsQuery>);

    render(<FlaggedReferralsPage />);

    expect(
      screen.getByRole('heading', { name: 'Flagged referrals' }),
    ).toBeTruthy();
    expect(screen.getByText('Shared device detected')).toBeTruthy();
    expect(screen.getByText('alex@example.com')).toBeTruthy();
    expect(screen.getByText('taylor@example.com')).toBeTruthy();
  });
});
