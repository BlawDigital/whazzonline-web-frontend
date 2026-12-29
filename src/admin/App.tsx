import { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleDollarSign,
  Eye,
  EyeOff,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Mail,
  Menu,
  Search,
  Settings,
  Shield,
  Store,
  Tag,
  Truck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import {
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useOutletContext,
} from 'react-router-dom';
import './index.css';
import { useGetAdminAccessQuery, useGetAdminSystemAlertsQuery } from './api/adminApi';
import {
  useGetCurrentUserQuery,
  useLoginMutation,
  useLogoutAdminSessionMutation,
  useResendAdminLoginCodeMutation,
  useResendPasswordResetCodeMutation,
  useRequestPasswordResetMutation,
  useResetPasswordMutation,
  useVerifyAdminLoginMutation,
  useVerifyPasswordResetMutation,
} from './api/authApi';
import { logout, setCredentials } from './store/authSlice';
import { useAppDispatch, useAppSelector } from './store/hooks';
import { FlaggedReferralsPage } from './features/referrals/FlaggedReferralsPage';
import { ReferralsPage } from './features/referrals/ReferralsPage';
import { ModerationPage } from './features/moderation/ModerationPage';
import { UsersPage } from './features/users/UsersPage';
import { VendorsPage } from './features/users/VendorsPage';
import { AnalyticsPage } from './features/analytics/AnalyticsPage';
import { DashboardPage } from './features/analytics/DashboardPage';
import { SystemAlertsPage } from './features/analytics/SystemAlertsPage';
import { FinancePage } from './features/finance/FinancePage';
import { DeliveriesPage } from './features/deliveries/DeliveriesPage';
import { AuditPage } from './features/audit/AuditPage';
import { SupportPage } from './features/support/SupportPage';
import { OrdersPage } from './features/orders/OrdersPage';
import { ReportsPage } from './features/reports/ReportsPage';
import { SecurityPage } from './features/security/SecurityPage';
import { AdminAccessPage } from './features/security/AdminAccessPage';
import { AcceptInvitePage } from './features/security/AcceptInvitePage';

type LoginView = 'password' | 'verification' | 'forgot';
type ForgotStep = 'request' | 'verify' | 'update' | 'success';
type ReportingRange = { from: string; to: string; label: string };

function dateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function reportingRangeForDays(days: number): ReportingRange {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - days + 1);
  return {
    from: dateInputValue(start),
    to: dateInputValue(end),
    label: `Last ${days} days`,
  };
}

function OtpField({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block" htmlFor={id}>
      <span className="sr-only">{label}</span>
      <span className="relative mx-auto block w-full max-w-[400px] focus-within:ring-2 focus-within:ring-emerald-100">
        <span aria-hidden="true" className="grid grid-cols-6 gap-2">
          {Array.from({ length: 6 }, (_, index) => (
            <span
              className="flex h-[54px] min-w-0 items-center justify-center rounded-md border border-slate-300 bg-white text-lg font-medium text-slate-950"
              key={index}
            >
              {value[index] ?? ''}
            </span>
          ))}
        </span>
        <input
          autoComplete="one-time-code"
          className="absolute inset-0 h-full w-full cursor-text opacity-0"
          id={id}
          inputMode="numeric"
          maxLength={6}
          onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, 6))}
          pattern="[0-9]{6}"
          required
          type="text"
          value={value}
        />
      </span>
    </label>
  );
}

const navItems: Array<{
  label: string;
  to: string;
  icon: LucideIcon;
  permissions: string[];
}> = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, permissions: ['analytics:read'] },
  { label: 'Users', to: '/admin/users', icon: Users, permissions: ['users:read'] },
  { label: 'Buyers', to: '/admin/purchasers', icon: Tag, permissions: ['users:read'] },
  { label: 'Vendors', to: '/admin/vendors', icon: Store, permissions: ['users:read'] },
  { label: 'Transactions', to: '/admin/transactions', icon: CircleDollarSign, permissions: ['transactions:read'] },
  { label: 'Blawshipping', to: '/admin/deliveries', icon: Truck, permissions: ['deliveries:read'] },
  { label: 'SCROLL & Moderation', to: '/admin/moderation', icon: Shield, permissions: ['referrals:read'] },
  { label: 'Referrals', to: '/admin/referrals', icon: Tag, permissions: ['referrals:read'] },
  { label: 'Reports', to: '/admin/reports', icon: BarChart3, permissions: ['reports:read'] },
  {
    label: 'Settings',
    to: '/admin/settings',
    icon: Settings,
    permissions: ['admin:manage', 'audit:read', 'security:read', 'support:read'],
  },
];

function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  const [resendAdminLoginCode, resendLoginState] = useResendAdminLoginCodeMutation();
  const [verifyAdminLogin, verifyState] = useVerifyAdminLoginMutation();
  const [requestPasswordReset, requestResetState] = useRequestPasswordResetMutation();
  const [resendPasswordResetCode, resendResetState] = useResendPasswordResetCodeMutation();
  const [verifyPasswordReset, verifyResetState] = useVerifyPasswordResetMutation();
  const [resetPassword, resetPasswordState] = useResetPasswordMutation();
  const [view, setView] = useState<LoginView>('password');
  const [forgotStep, setForgotStep] = useState<ForgotStep>('request');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [loginChallengeId, setLoginChallengeId] = useState('');
  const [code, setCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');
  const [resetEmail, setResetEmail] = useState('');
  const [resetChallengeId, setResetChallengeId] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetError, setResetError] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');
    try {
      const response = await login({ email, password }).unwrap();
      if (response.requiresTwoFactor) {
        setVerificationEmail(response.email);
        setLoginChallengeId(response.challengeId);
        setPassword('');
        setCode('');
        setNoticeMessage('');
        setView('verification');
        return;
      }
      setPassword('');
      dispatch(setCredentials({ accessToken: response.accessToken, remember: rememberMe }));
      navigate('/admin', { replace: true });
    } catch {
      setErrorMessage('Sign-in failed. Check your credentials and try again.');
    }
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');
    try {
      const response = await verifyAdminLogin({
        challengeId: loginChallengeId,
        code,
      }).unwrap();
      setPassword('');
      dispatch(setCredentials({ accessToken: response.accessToken, remember: rememberMe }));
      navigate('/admin', { replace: true });
    } catch {
      setErrorMessage('Verification failed. Check the code and try again.');
    }
  }

  async function resendLoginCode() {
    setErrorMessage('');
    setNoticeMessage('');
    try {
      const response = await resendAdminLoginCode({
        challengeId: loginChallengeId,
      }).unwrap();
      setCode('');
      setNoticeMessage(response.message);
    } catch {
      setErrorMessage('Could not resend the sign-in code. Wait a moment and try again.');
    }
  }

  async function sendResetCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResetError('');
    setResetMessage('');
    try {
      const response = await requestPasswordReset({ email: resetEmail }).unwrap();
      setResetMessage(response.message);
      setResetChallengeId(response.challengeId);
      setResetCode('');
      setForgotStep('verify');
    } catch {
      setResetError('Could not request a reset code. Check the email and try again.');
    }
  }

  async function verifyResetCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResetError('');
    setResetMessage('');
    try {
      await verifyPasswordReset({
        challengeId: resetChallengeId,
        code: resetCode,
      }).unwrap();
      setForgotStep('update');
    } catch {
      setResetError('The reset code is invalid or expired. Check your email and try again.');
    }
  }

  async function resendResetCode() {
    setResetError('');
    setResetMessage('');
    try {
      const response = await resendPasswordResetCode({
        challengeId: resetChallengeId,
      }).unwrap();
      setResetCode('');
      setResetMessage(response.message);
    } catch {
      setResetError('Could not resend the reset code. Wait a moment and try again.');
    }
  }

  async function updatePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResetError('');
    setResetMessage('');
    if (newPassword !== confirmPassword) {
      setResetError('The passwords do not match.');
      return;
    }
    try {
      const response = await resetPassword({
        challengeId: resetChallengeId,
        code: resetCode,
        password: newPassword,
      }).unwrap();
      setResetMessage(response.message);
      setNewPassword('');
      setConfirmPassword('');
      setForgotStep('success');
    } catch {
      setResetError('Could not update the password. Verify the reset code and try again.');
    }
  }

  function returnToSignIn() {
    setView('password');
    setForgotStep('request');
    setResetMessage('');
    setResetError('');
    setResetCode('');
    setResetChallengeId('');
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
  }

  return (
    <main className="min-h-screen bg-[#f7f8f7]">
      <header className="flex h-[88px] items-center bg-[#08685e] px-6 sm:px-[100px]">
        <img
          alt="Whazzonline"
          className="h-[47px] w-[64px] object-contain"
          src="/admin/whazzonline-mark.png"
        />
      </header>
      <div className="grid min-h-[calc(100vh-88px)] place-items-center px-4 py-10">
        <section className="w-full max-w-[560px] rounded-xl border border-slate-100 bg-white px-6 py-8 shadow-[0_8px_30px_rgba(16,24,40,0.08)] sm:min-h-[775px] sm:px-12 sm:py-12">
          {view === 'forgot' ? forgotStep === 'success' ? (
            <div className="flex min-h-[679px] flex-col items-center justify-center text-center">
              <div className="flex h-[38px] w-[146px] items-center justify-center rounded-full bg-emerald-50 text-sm font-medium text-emerald-900">
                Admin Console
              </div>
              <CheckCircle2 aria-hidden="true" className="mt-12 size-24 text-emerald-600" />
              <h1 className="mt-8 text-2xl font-semibold text-slate-950">
                Password updated.
              </h1>
              <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">
                Your password has been reset successfully. You can now sign in with your new details.
              </p>
              <button
                className="mt-10 h-14 w-full max-w-[464px] rounded-md bg-[#08685e] px-4 text-sm font-semibold text-white hover:bg-[#07584f]"
                onClick={returnToSignIn}
                type="button"
              >
                Return to sign in
              </button>
            </div>
          ) : (
            <>
              <button
                className="mb-5 text-xs font-medium text-emerald-800 hover:underline"
                onClick={returnToSignIn}
                type="button"
              >
                Back to sign in
              </button>
              <div className="text-center">
                <div className="mx-auto flex h-[38px] w-[146px] items-center justify-center rounded-full bg-emerald-50 text-sm font-medium text-emerald-900">
                  Admin Console
                </div>
                <h1 className="mt-8 text-[26px] font-semibold leading-9 text-slate-950">
                  {forgotStep === 'request'
                    ? 'Reset your password'
                    : forgotStep === 'verify'
                      ? 'Verify reset code'
                      : 'Create a new password'}
                </h1>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {forgotStep === 'request'
                    ? 'Enter your administrator email and we will send a reset code if it is linked to an account.'
                    : forgotStep === 'verify'
                      ? `Enter the six-digit reset code sent to ${resetEmail}.`
                      : 'Choose a new password for your administrator account.'}
                </p>
              </div>
              {resetMessage && (
                <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">
                  {resetMessage}
                </p>
              )}
              {resetError && (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">
                  {resetError}
                </p>
              )}
              {forgotStep === 'request' && (
                <form className="mt-10 space-y-5" onSubmit={(event) => void sendResetCode(event)}>
                  <label className="block text-sm font-medium leading-[21px] text-slate-700" htmlFor="reset-email">
                    Email address
                    <input
                      autoComplete="email"
                      className="mt-2 h-14 w-full rounded-md border border-slate-300 px-4 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                      id="reset-email"
                      onChange={(event) => setResetEmail(event.target.value)}
                      required
                      type="email"
                      value={resetEmail}
                    />
                  </label>
                  <button
                    className="h-14 w-full rounded-md bg-[#08685e] px-4 text-sm font-semibold text-white hover:bg-[#07584f] disabled:opacity-60"
                    disabled={requestResetState.isLoading}
                    type="submit"
                  >
                    {requestResetState.isLoading ? 'Sending code…' : 'Send reset code'}
                  </button>
                </form>
              )}
              {forgotStep === 'verify' && (
                <form className="mt-10" onSubmit={(event) => void verifyResetCode(event)}>
                  <OtpField
                    id="reset-code"
                    label="Six-digit reset code"
                    onChange={setResetCode}
                    value={resetCode}
                  />
                  <div className="mt-6 text-center text-sm text-slate-600">
                    Didn't receive the code?{' '}
                    <button
                      className="font-medium text-[#08685e] underline disabled:opacity-60"
                      disabled={resendResetState.isLoading}
                      onClick={() => void resendResetCode()}
                      type="button"
                    >
                      {resendResetState.isLoading ? 'Sending…' : 'Resend'}
                    </button>
                  </div>
                  <button
                    className="mt-7 h-14 w-full rounded-md bg-[#08685e] px-4 text-sm font-semibold text-white hover:bg-[#07584f] disabled:opacity-60"
                    disabled={verifyResetState.isLoading || resetCode.length !== 6}
                    type="submit"
                  >
                    {verifyResetState.isLoading ? 'Verifying…' : 'Verify code'}
                  </button>
                </form>
              )}
              {forgotStep === 'update' && !resetMessage && (
                <form className="mt-10 space-y-5" onSubmit={(event) => void updatePassword(event)}>
                  <label className="block text-sm font-medium leading-[21px] text-slate-700" htmlFor="new-password">
                    New password
                    <input
                      autoComplete="new-password"
                      className="mt-2 h-14 w-full rounded-md border border-slate-300 px-4 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                      id="new-password"
                      minLength={8}
                      onChange={(event) => setNewPassword(event.target.value)}
                      required
                      type="password"
                      value={newPassword}
                    />
                  </label>
                  <label className="block text-sm font-medium leading-[21px] text-slate-700" htmlFor="confirm-new-password">
                    Confirm new password
                    <input
                      autoComplete="new-password"
                      className="mt-2 h-14 w-full rounded-md border border-slate-300 px-4 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                      id="confirm-new-password"
                      minLength={8}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      required
                      type="password"
                      value={confirmPassword}
                    />
                  </label>
                  <button
                    className="h-14 w-full rounded-md bg-[#08685e] px-4 text-sm font-semibold text-white hover:bg-[#07584f] disabled:opacity-60"
                    disabled={resetPasswordState.isLoading}
                    type="submit"
                  >
                    {resetPasswordState.isLoading ? 'Updating…' : 'Update password'}
                  </button>
                </form>
              )}
            </>
          ) : (
            <>
              <div className="text-center">
                <div className="mx-auto flex h-[38px] w-[146px] items-center justify-center rounded-full bg-emerald-50 text-sm font-medium text-emerald-900">
                  Admin Console
                </div>
                <h1 className="mt-8 text-[26px] font-semibold leading-9 text-slate-950">
                  {view === 'verification' ? 'Verify your sign in' : 'Sign in to your account'}
                </h1>
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  {view === 'verification'
                    ? `Enter the verification code sent to ${verificationEmail}.`
                    : 'Enter your details to access the Whazzonline Admin Console.'}
                </p>
              </div>
              {view === 'verification' ? (
                <form className="mt-[60px]" onSubmit={(event) => void verify(event)}>
                  <OtpField
                    id="admin-login-code"
                    label="Six-digit verification code"
                    onChange={setCode}
                    value={code}
                  />
                  <div className="mt-6 text-center text-sm text-slate-600">
                    Didn't receive the code?{' '}
                    <button
                      className="font-medium text-[#08685e] underline disabled:opacity-60"
                      disabled={resendLoginState.isLoading}
                      onClick={() => void resendLoginCode()}
                      type="button"
                    >
                      {resendLoginState.isLoading ? 'Sending…' : 'Resend'}
                    </button>
                  </div>
                  {noticeMessage && (
                    <p className="mt-3 text-center text-sm text-emerald-800" role="status">
                      {noticeMessage}
                    </p>
                  )}
                  {errorMessage && (
                    <p className="mt-3 text-center text-sm text-red-700" role="alert">
                      {errorMessage}
                    </p>
                  )}
                  <button
                    className="mt-7 h-14 w-full rounded-md bg-[#08685e] px-4 text-sm font-semibold text-white hover:bg-[#07584f] disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={verifyState.isLoading || code.length !== 6}
                    type="submit"
                  >
                    {verifyState.isLoading ? 'Verifying…' : 'Verify and sign in'}
                  </button>
                  <button
                    className="mt-5 w-full text-sm text-slate-600 underline"
                    onClick={() => {
                      setView('password');
                      setVerificationEmail('');
                      setLoginChallengeId('');
                      setCode('');
                      setPassword('');
                      setErrorMessage('');
                      setNoticeMessage('');
                    }}
                    type="button"
                  >
                    Return to password sign-in
                  </button>
                </form>
              ) : (
                <form className="mt-[60px]" onSubmit={(event) => void submit(event)}>
                  <div className="space-y-5">
                    <label className="block text-sm font-medium leading-[21px] text-slate-700" htmlFor="admin-email">
                    Email address
                      <span className="relative mt-2 block">
                        <Mail aria-hidden="true" className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
                        <input
                          autoComplete="username"
                          className="h-14 w-full rounded-md border border-slate-300 pl-11 pr-4 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                          id="admin-email"
                          onChange={(event) => setEmail(event.target.value)}
                          required
                          type="email"
                          value={email}
                        />
                      </span>
                    </label>
                    <label className="block text-sm font-medium leading-[21px] text-slate-700" htmlFor="admin-password">
                    Password
                      <span className="relative mt-2 block">
                        <LockKeyhole aria-hidden="true" className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-400" />
                        <input
                          autoComplete="current-password"
                          className="h-14 w-full rounded-md border border-slate-300 pl-11 pr-12 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
                          id="admin-password"
                          onChange={(event) => setPassword(event.target.value)}
                          required
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                        />
                        <button
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                          onClick={() => setShowPassword((current) => !current)}
                          type="button"
                        >
                          {showPassword
                            ? <EyeOff aria-hidden="true" className="size-5" />
                            : <Eye aria-hidden="true" className="size-5" />}
                        </button>
                      </span>
                    </label>
                  </div>
                  <div className="mt-2 flex h-[21px] items-center justify-between gap-3 text-sm">
                    <label className="flex items-center gap-2 text-slate-600">
                      <input
                        checked={rememberMe}
                        className="size-5 accent-[#08685e]"
                        onChange={(event) => setRememberMe(event.target.checked)}
                        type="checkbox"
                      />
                      Remember me
                    </label>
                    <button
                      className="font-medium text-[#08685e] hover:underline"
                      onClick={() => {
                        setPassword('');
                        setResetEmail(email);
                        setResetChallengeId('');
                        setView('forgot');
                        setResetMessage('');
                        setResetError('');
                      }}
                      type="button"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  {errorMessage && (
                    <p className="mt-3 text-sm text-red-700" role="alert">{errorMessage}</p>
                  )}
                  <button
                    className="mt-[60px] h-14 w-full rounded-md bg-[#08685e] px-4 text-sm font-semibold text-white hover:bg-[#07584f] disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={isLoading}
                    type="submit"
                  >
                    {isLoading ? 'Signing in…' : 'Sign in'}
                  </button>
                </form>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}

function RequireAdmin() {
  const dispatch = useAppDispatch();
  const token = useAppSelector((state) => state.auth.accessToken);
  const { data: user, isLoading, isError } = useGetCurrentUserQuery(undefined, {
    skip: !token,
  });

  useEffect(() => {
    if (isError) dispatch(logout());
  }, [dispatch, isError]);

  if (!token) return <Navigate to="/admin/login" replace />;
  if (isLoading) {
    return <p className="p-8 text-sm text-slate-600">Checking administrator access…</p>;
  }
  if (isError) return <Navigate to="/admin/login" replace />;
  if (user?.role !== 'ADMIN') {
    return (
      <main className="mx-auto max-w-xl p-8">
        <h1 className="text-xl font-semibold text-slate-950">
          Administrator access required
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          This console is available to active administrator accounts only.
        </p>
        <button
          className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-white"
          onClick={() => dispatch(logout())}
          type="button"
        >
          Sign out
        </button>
      </main>
    );
  }
  return <Outlet />;
}

function AdminLayout() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.accessToken);
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutAdminSession] = useLogoutAdminSessionMutation();
  const [globalSearch, setGlobalSearch] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reportingRange, setReportingRange] = useState(() => reportingRangeForDays(30));
  const [rangeDraft, setRangeDraft] = useState(() => reportingRangeForDays(30));
  const [rangePickerOpen, setRangePickerOpen] = useState(false);
  const [rangeError, setRangeError] = useState('');
  const { data } = useGetCurrentUserQuery(undefined, { skip: !user });
  const access = useGetAdminAccessQuery(undefined, { skip: !user });
  const displayName = data?.firstName || data?.email || 'Administrator';
  const permissions = access.data?.permissions ?? [];
  const canReadAlerts = permissions.includes('analytics:read');
  const alerts = useGetAdminSystemAlertsQuery(undefined, { skip: !canReadAlerts });
  const visibleNavItems = navItems.filter((item) =>
    item.permissions.some((permission) => permissions.includes(permission)),
  );

  useEffect(() => {
    if (!user) return;
    let timer: number;
    const resetTimer = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => dispatch(logout()), 30 * 60 * 1000);
    };
    const activityEvents = ['pointerdown', 'keydown', 'mousemove', 'scroll', 'touchstart'];
    activityEvents.forEach((event) => window.addEventListener(event, resetTimer, { passive: true }));
    resetTimer();
    return () => {
      window.clearTimeout(timer);
      activityEvents.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, [dispatch, user]);

  async function signOut() {
    try {
      await logoutAdminSession().unwrap();
    } catch (error) {
      console.error('Could not revoke the admin session before local logout.', error);
    } finally {
      dispatch(logout());
    }
  }

  function searchAccounts(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = globalSearch.trim();
    if (!query) return;
    navigate(`/admin/users?search=${encodeURIComponent(query)}`);
    setMobileMenuOpen(false);
  }

  function chooseReportingPreset(days: number) {
    const nextRange = reportingRangeForDays(days);
    setReportingRange(nextRange);
    setRangeDraft(nextRange);
    setRangeError('');
    setRangePickerOpen(false);
  }

  function applyCustomReportingRange() {
    if (!rangeDraft.from || !rangeDraft.to || rangeDraft.from > rangeDraft.to) {
      setRangeError('Choose a valid start and end date.');
      return;
    }
    const dayCount =
      Math.floor(
        (Date.parse(`${rangeDraft.to}T00:00:00Z`) -
          Date.parse(`${rangeDraft.from}T00:00:00Z`)) /
          86_400_000,
      ) + 1;
    if (dayCount > 366) {
      setRangeError('Choose a range of 366 days or fewer.');
      return;
    }
    setReportingRange({ ...rangeDraft, label: 'Custom range' });
    setRangeError('');
    setRangePickerOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#f7f8f7] text-slate-900 lg:grid lg:grid-cols-[clamp(250px,20.72vw,358px)_minmax(0,1fr)]">
      {mobileMenuOpen && (
        <button
          aria-label="Close admin navigation"
          className="fixed inset-0 z-20 bg-slate-950/30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          type="button"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex h-screen w-[min(88vw,358px)] -translate-x-full flex-col border-r border-[#72cda6] bg-white transition-transform lg:sticky lg:top-0 lg:z-auto lg:w-auto lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : ''
        }`}
      >
        <div className="flex h-[90px] shrink-0 items-center px-6">
          <NavLink
            aria-label="Whazzonline dashboard"
            className="relative block h-8 w-36 overflow-hidden"
            to="/admin"
          >
            <img
              alt=""
              aria-hidden="true"
              className="absolute left-0 top-[-28px] w-36 max-w-none"
              src="/admin/whazzonline-wordmark.png"
            />
          </NavLink>
        </div>
        <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {visibleNavItems.map(({ label, to, icon: Icon }) => (
            <NavLink
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition ${
                    isActive ||
                    (to === '/' &&
                      (location.pathname.startsWith('/admin/orders') ||
                        location.pathname === '/admin/alerts'))
                    ? 'bg-[#08685e] font-medium text-white'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-[#08685e]'
                }`
              }
              end={to === '/'}
              key={to}
              onClick={() => setMobileMenuOpen(false)}
              to={to}
            >
              <Icon aria-hidden="true" size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="shrink-0 p-3">
          <button
            className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-[#f4f4f4] text-xs text-slate-600 transition hover:bg-slate-200"
            onClick={() => void signOut()}
            type="button"
          >
            <LogOut aria-hidden="true" size={15} />
            Logout
          </button>
        </div>
      </aside>
      <div className="min-w-0 lg:col-start-2">
        <header className="flex min-h-[90px] flex-wrap items-center gap-4 border-b border-slate-100 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex w-full items-center gap-3 lg:w-auto">
            <button
              aria-label="Open admin navigation"
              className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
              type="button"
            >
              <Menu aria-hidden="true" size={19} />
            </button>
            {location.pathname === '/admin' && (
              <div className="relative shrink-0">
                <button
                  aria-expanded={rangePickerOpen}
                  aria-haspopup="dialog"
                  aria-label={`Reporting period: ${reportingRange.label}`}
                  className="flex h-10 items-center gap-2 rounded-md bg-[#f5f5f5] px-3 text-xs text-slate-600 hover:bg-slate-100"
                  onClick={() => setRangePickerOpen((open) => !open)}
                  type="button"
                >
                  <CalendarDays aria-hidden="true" size={15} />
                  {reportingRange.label}
                  <ChevronDown aria-hidden="true" size={13} />
                </button>
                {rangePickerOpen && (
                  <section
                    aria-label="Choose reporting period"
                    className="absolute left-0 top-full z-50 mt-2 w-[min(90vw,320px)] rounded-xl border border-slate-200 bg-white p-4 shadow-lg"
                    role="dialog"
                  >
                    <p className="text-sm font-semibold text-slate-900">Reporting period</p>
                    <div aria-label="Date presets" className="mt-3 grid grid-cols-3 gap-2" role="group">
                      {[7, 30, 90].map((days) => (
                        <button
                          aria-pressed={reportingRange.label === `Last ${days} days`}
                          className="rounded-md border border-slate-200 px-2 py-2 text-xs text-slate-700 hover:bg-emerald-50 aria-pressed:border-emerald-700 aria-pressed:text-emerald-800"
                          key={days}
                          onClick={() => chooseReportingPreset(days)}
                          type="button"
                        >
                          {days} days
                        </button>
                      ))}
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <label className="min-w-0 text-xs text-slate-600">
                        From
                        <input
                          className="mt-1 w-full min-w-0 rounded-md border border-slate-300 px-2 py-2 text-xs"
                          max={rangeDraft.to}
                          onChange={(event) =>
                            setRangeDraft((current) => ({ ...current, from: event.target.value }))
                          }
                          type="date"
                          value={rangeDraft.from}
                        />
                      </label>
                      <label className="min-w-0 text-xs text-slate-600">
                        To
                        <input
                          className="mt-1 w-full min-w-0 rounded-md border border-slate-300 px-2 py-2 text-xs"
                          min={rangeDraft.from}
                          onChange={(event) =>
                            setRangeDraft((current) => ({ ...current, to: event.target.value }))
                          }
                          type="date"
                          value={rangeDraft.to}
                        />
                      </label>
                    </div>
                    {rangeError && (
                      <p className="mt-2 text-xs text-red-700" role="alert">{rangeError}</p>
                    )}
                    <button
                      className="mt-3 w-full rounded-md bg-[#08685e] px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                      onClick={applyCustomReportingRange}
                      type="button"
                    >
                      Apply custom range
                    </button>
                  </section>
                )}
              </div>
            )}
          </div>
          <form
            className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-[#f7f7f7] px-3 sm:max-w-[530px]"
            onSubmit={searchAccounts}
            role="search"
          >
            <Search aria-hidden="true" className="shrink-0 text-slate-400" size={15} />
            <label className="sr-only" htmlFor="global-admin-search">Search users, buyers, and vendors</label>
            <input
              className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
              id="global-admin-search"
              onChange={(event) => setGlobalSearch(event.target.value)}
              placeholder="Search users, buyers, and vendors..."
              value={globalSearch}
            />
          </form>
          <div className="ml-auto flex items-center gap-3">
            {canReadAlerts && (
              <Link
                aria-label={`System alerts${alerts.data?.counts.all ? `, ${alerts.data.counts.all} active` : ''}`}
                className="relative grid size-9 place-items-center rounded-full bg-[#f7f7f7] text-slate-700 hover:bg-emerald-50"
                to="/admin/alerts"
              >
                <Bell aria-hidden="true" size={17} />
                {Boolean(alerts.data?.counts.all) && (
                  <span className="absolute -right-1 -top-1 grid min-h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[9px] text-white">
                    {alerts.data?.counts.all}
                  </span>
                )}
              </Link>
            )}
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-900">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
            <div className="hidden min-w-0 sm:block">
              <p className="text-xs font-semibold text-slate-900">Admin Panel</p>
              <p className="max-w-40 truncate text-[10px] text-slate-500">{data?.email || displayName}</p>
            </div>
          </div>
        </header>
        <main className="min-h-[calc(100vh-90px)] p-4 sm:p-5 lg:p-6">
          <Outlet context={{ reportingRange }} />
        </main>
      </div>
    </div>
  );
}

function RequirePermission({ permission }: { permission: string }) {
  const outletContext = useOutletContext<
    { reportingRange: ReportingRange } | undefined
  >();
  const access = useGetAdminAccessQuery();
  if (access.isLoading) {
    return <p className="p-8 text-sm text-slate-600">Checking role permissions…</p>;
  }
  if (access.isError || !access.data) {
    return <p className="p-8 text-sm text-red-700" role="alert">Could not verify administrator permissions.</p>;
  }
  if (!access.data.permissions.includes(permission)) {
    const firstAllowed = navItems.find((item) =>
      item.to !== '/admin/settings' &&
      item.permissions.some((itemPermission) => access.data?.permissions.includes(itemPermission)),
    );
    const settingsFallbacks: Array<[string, string]> = [
      ['admin:manage', '/admin/settings/admins'],
      ['audit:read', '/admin/settings/audit'],
      ['security:read', '/admin/settings/security'],
      ['support:read', '/admin/settings/support'],
    ];
    const settingsFallback = settingsFallbacks.find(([availablePermission]) =>
      access.data?.permissions.includes(availablePermission),
    );
    return <Navigate to={firstAllowed?.to ?? settingsFallback?.[1] ?? '/admin/login'} replace />;
  }
  return <Outlet context={outletContext} />;
}

function SettingsLayout() {
  const access = useGetAdminAccessQuery();
  const settingsTabs = [
    { label: 'Roles & Permissions', to: '/admin/settings/admins' },
    { label: 'Audit Log', to: '/admin/settings/audit', permission: 'audit:read' },
    { label: 'Security', to: '/admin/settings/security', permission: 'security:read' },
    { label: 'Support', to: '/admin/settings/support', permission: 'support:read' },
  ].filter((tab) => !tab.permission || access.data?.permissions.includes(tab.permission));

  if (access.isLoading) return <p className="p-8 text-sm text-slate-600">Loading settings…</p>;
  if (access.isError || !access.data) {
    return <p className="p-8 text-sm text-red-700" role="alert">Could not load settings access.</p>;
  }

  return (
    <div className="space-y-5">
      <header>
        <h2 className="text-xl font-semibold text-slate-950">Settings</h2>
        <p className="mt-1 text-xs text-slate-500">
          Review your role, administrator access, audit history, and security policies.
        </p>
      </header>
      <nav aria-label="Settings sections" className="flex gap-5 overflow-x-auto border-b border-slate-200 px-1">
        {settingsTabs.map((tab) => (
          <NavLink
            className={({ isActive }) =>
              `whitespace-nowrap border-b-2 px-1 pb-3 text-xs ${
                isActive
                  ? 'border-[#08685e] font-semibold text-[#08685e]'
                  : 'border-transparent text-slate-500 hover:text-slate-900'
              }`
            }
            end
            key={tab.to}
            to={tab.to}
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}

function SettingsIndexPage() {
  const access = useGetAdminAccessQuery();
  if (access.isLoading) return <p className="p-8 text-sm text-slate-600">Loading settings…</p>;
  if (access.isError || !access.data) {
    return <p className="p-8 text-sm text-red-700" role="alert">Could not load settings access.</p>;
  }
  return <Navigate replace to="/admin/settings/admins" />;
}

function RequireAnyPermission({ permissions }: { permissions: string[] }) {
  const access = useGetAdminAccessQuery();
  if (access.isLoading) return <p className="p-8 text-sm text-slate-600">Checking settings access…</p>;
  if (access.isError || !access.data) {
    return <p className="p-8 text-sm text-red-700" role="alert">Could not verify settings access.</p>;
  }
  if (!permissions.some((permission) => access.data.permissions.includes(permission))) {
    return <Navigate replace to="/admin" />;
  }
  return <Outlet />;
}

function ComingSoonPage() {
  return (
    <section>
      <h2 className="text-2xl font-semibold text-slate-950">Coming soon</h2>
      <p className="mt-2 text-sm text-slate-600">
        This admin area has not been implemented yet.
      </p>
    </section>
  );
}

export default function App() {
  return (
    <div className="admin-root">
      <Routes>
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin/accept-invite" element={<AcceptInvitePage />} />
        <Route element={<RequireAdmin />}>
          <Route element={<AdminLayout />}>
            <Route element={<RequirePermission permission="analytics:read" />}>
              <Route path="/admin" element={<DashboardPage />} />
              <Route path="/admin/analytics" element={<AnalyticsPage />} />
              <Route path="/admin/alerts" element={<SystemAlertsPage />} />
            </Route>
            <Route element={<RequirePermission permission="referrals:read" />}>
              <Route path="/admin/moderation" element={<ModerationPage />} />
              <Route path="/admin/referrals" element={<ReferralsPage />} />
              <Route path="/admin/referrals/flagged" element={<FlaggedReferralsPage />} />
            </Route>
            <Route element={<RequirePermission permission="users:read" />}>
              <Route path="/admin/users/:userId?" element={<UsersPage key="users" />} />
              <Route path="/admin/purchasers/:userId?" element={<UsersPage key="purchasers" initialType="buyers" />} />
              <Route path="/admin/vendors/:userId?" element={<VendorsPage />} />
            </Route>
            <Route element={<RequirePermission permission="transactions:read" />}>
              <Route path="/admin/transactions" element={<FinancePage />} />
            </Route>
            <Route element={<RequirePermission permission="orders:read" />}>
              <Route path="/admin/orders" element={<OrdersPage />} />
              <Route path="/admin/orders/:orderId" element={<OrdersPage />} />
            </Route>
            <Route element={<RequirePermission permission="deliveries:read" />}>
              <Route path="/admin/deliveries" element={<DeliveriesPage />} />
            </Route>
            <Route element={<RequirePermission permission="support:read" />}>
              <Route path="/admin/support" element={<SupportPage />} />
            </Route>
            <Route
              element={
                <RequireAnyPermission
                  permissions={['admin:manage', 'audit:read', 'security:read', 'support:read']}
                />
              }
            >
              <Route element={<SettingsLayout />} path="/admin/settings">
                <Route index element={<SettingsIndexPage />} />
                <Route element={<AdminAccessPage />} path="admins" />
                <Route element={<RequirePermission permission="audit:read" />}>
                  <Route element={<AuditPage />} path="audit" />
                </Route>
                <Route element={<RequirePermission permission="security:read" />}>
                  <Route element={<SecurityPage />} path="security" />
                </Route>
                <Route element={<RequirePermission permission="support:read" />}>
                  <Route element={<SupportPage />} path="support" />
                </Route>
              </Route>
            </Route>
            <Route element={<RequirePermission permission="reports:read" />}>
              <Route path="/admin/reports" element={<ReportsPage />} />
            </Route>
            <Route path="/admin/audit" element={<Navigate replace to="/admin/settings/audit" />} />
            <Route path="/admin/security" element={<Navigate replace to="/admin/settings/security" />} />
            <Route path="*" element={<ComingSoonPage />} />
          </Route>
        </Route>
      </Routes>
    </div>
  );
}
