// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  useGetPurchaserAnalyticsQuery,
  useGetUserAnalyticsQuery,
} from '../../api/adminApi';
import { AnalyticsPage } from './AnalyticsPage';

vi.mock('../../api/adminApi', () => ({
  useGetPurchaserAnalyticsQuery: vi.fn(),
  useGetUserAnalyticsQuery: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AnalyticsPage', () => {
  it('does not present untracked funnel events as zero', () => {
    vi.mocked(useGetUserAnalyticsQuery).mockReturnValue({
      data: {
        totalUsers: 10,
        activeUsers: 9,
        buyers: 6,
        vendors: 4,
        newUsersLast30Days: 2,
        signupTrend: [{ date: '2026-12-01', count: 2 }],
        returningPurchasers: 1,
        purchaserRepeatRate: 50,
        dataCoverage: {
          loginActivity: false,
          deviceAndLocationHistory: false,
          retention: false,
          signupTrendTruncated: false,
        },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never);
    vi.mocked(useGetPurchaserAnalyticsQuery).mockReturnValue({
      data: {
        totalBuyers: 6,
        uniquePurchasers: 2,
        paidOrders: 3,
        grossMerchandiseValue: 100,
        repeatPurchasers: 1,
        repeatPurchaseRate: 50,
        funnel: {
          activeUsers: 6,
          viewedProduct: null,
          addedToCart: null,
          ordered: 2,
          paid: 2,
        },
        dataCoverage: {
          productViews: false,
          cartEvents: false,
          refundAmounts: false,
        },
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    } as never);

    render(<AnalyticsPage />);

    expect(screen.getAllByText('Not tracked')).toHaveLength(2);
    expect(
      screen.getByText(/Product-view and cart funnel events are not currently stored/i),
    ).toBeTruthy();
  });
});
