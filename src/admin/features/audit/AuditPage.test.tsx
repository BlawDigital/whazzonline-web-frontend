// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  useGetAdminAccessQuery,
  useGetAdminAuditQuery,
} from '../../api/adminApi';
import { AuditPage } from './AuditPage';

vi.mock('../../api/adminApi', () => ({
  adminApi: { endpoints: { getAdminAuditExport: { initiate: vi.fn() } } },
  useGetAdminAccessQuery: vi.fn(),
  useGetAdminAuditQuery: vi.fn(),
}));

vi.mock('../../store/hooks', () => ({
  useAppDispatch: () => vi.fn(),
}));

vi.mock('../../utils/csv', () => ({
  downloadCsv: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('AuditPage', () => {
  it('passes audit filters to the API and hides export without permission', () => {
    vi.mocked(useGetAdminAccessQuery).mockReturnValue({
      data: { permissions: ['audit:read'] },
    } as never);
    vi.mocked(useGetAdminAuditQuery).mockReturnValue({
      data: { events: [], total: 0, page: 1, pageSize: 25 },
      isLoading: false,
      isError: false,
    } as never);

    render(<AuditPage />);
    fireEvent.change(screen.getByLabelText('Admin'), {
      target: { value: 'ops@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Target user or order'), {
      target: { value: 'user-42' },
    });
    fireEvent.change(screen.getByLabelText('From'), {
      target: { value: '2025-01-01' },
    });
    fireEvent.change(screen.getByLabelText('To'), {
      target: { value: '2025-01-31' },
    });

    expect(useGetAdminAuditQuery).toHaveBeenLastCalledWith({
      actor: 'ops@example.com',
      target: 'user-42',
      entityType: undefined,
      action: undefined,
      from: '2025-01-01',
      to: '2025-01-31',
      page: 1,
      pageSize: 25,
    });
    expect(screen.queryByRole('button', { name: 'Export filtered audit log' })).toBeNull();
  });
});
