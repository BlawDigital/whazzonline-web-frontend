import { describe, expect, it } from 'vitest';
import { normalizeAdminUserOrdersResponse } from './adminApi';

describe('normalizeAdminUserOrdersResponse', () => {
  it('filters and paginates legacy array responses', () => {
    const response = normalizeAdminUserOrdersResponse(
      [
        {
          id: 'order-1',
          createdAt: '2026-12-01T10:00:00.000Z',
          status: 'delivered',
          paymentStatus: 'paid',
          total: 2500,
          paymentMethod: 'card',
          items: [{ id: 'item-1', name: 'Recorded item', quantity: 1, unitPrice: 2500 }],
        },
        {
          id: 'order-2',
          createdAt: '2026-12-02T10:00:00.000Z',
          status: 'delivered',
          paymentStatus: 'paid',
          total: 3500,
          paymentMethod: 'transfer',
          items: [{ id: 'item-2', name: 'Recorded item', quantity: 1, unitPrice: 3500 }],
        },
        {
          id: 'order-3',
          createdAt: '2026-12-03T10:00:00.000Z',
          status: 'pending',
          paymentStatus: 'pending',
          total: 1000,
          paymentMethod: 'card',
          items: [{ id: 'item-3', name: 'Other item', quantity: 1, unitPrice: 1000 }],
        },
      ],
      {
        userId: 'user-1',
        search: 'recorded',
        paymentStatus: 'paid',
        page: 2,
        pageSize: 1,
      },
    );

    expect(response).toEqual({
      orders: [
        {
          id: 'order-2',
          createdAt: '2026-12-02T10:00:00.000Z',
          status: 'delivered',
          paymentStatus: 'paid',
          total: 3500,
          paymentMethod: 'transfer',
          items: [{ id: 'item-2', name: 'Recorded item', quantity: 1, unitPrice: 3500 }],
        },
      ],
      total: 2,
      page: 2,
      pageSize: 1,
    });
  });
});
