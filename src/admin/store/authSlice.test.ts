// @vitest-environment happy-dom
import { describe, expect, it, beforeEach } from 'vitest';
import authReducer, { logout, setCredentials } from './authSlice';

describe('admin authentication storage', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('keeps admin credentials separate from the customer session', () => {
    localStorage.setItem('accessToken', 'customer-token');

    const loggedIn = authReducer(
      { accessToken: null },
      setCredentials({ accessToken: 'admin-token' }),
    );
    expect(localStorage.getItem('adminAccessToken')).toBe('admin-token');
    expect(localStorage.getItem('accessToken')).toBe('customer-token');

    authReducer(loggedIn, logout());
    expect(localStorage.getItem('adminAccessToken')).toBeNull();
    expect(localStorage.getItem('accessToken')).toBe('customer-token');
  });
});
