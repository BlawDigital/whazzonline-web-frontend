import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAcceptAdminInvitationMutation } from '../../api/authApi';

export function AcceptInvitePage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [feedback, setFeedback] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [acceptInvitation, state] = useAcceptAdminInvitationMutation();
  const email = searchParams.get('email') ?? '';
  const token = searchParams.get('token') ?? '';

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback('');
    setErrorMessage('');
    if (password !== confirmation) {
      setErrorMessage('The passwords do not match.');
      return;
    }
    try {
      const result = await acceptInvitation({ email, token, password }).unwrap();
      setFeedback(result.message);
      setPassword('');
      setConfirmation('');
    } catch {
      setErrorMessage('This invitation is invalid, expired, or already used.');
    }
  }

  if (!email || !token) {
    return (
      <main className="mx-auto max-w-lg p-8">
        <h1 className="text-2xl font-semibold">Invitation link is incomplete</h1>
        <Link className="mt-4 inline-block text-emerald-800 underline" to="/admin/login">Return to sign in</Link>
      </main>
    );
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">Whazzonline</p>
        <h1 className="mt-3 text-2xl font-semibold text-slate-950">Accept administrator invitation</h1>
        <p className="mt-2 text-sm text-slate-600">Create a password for {email}. Administrator sign-in also requires an email verification code.</p>
        {feedback ? (
          <div className="mt-6 space-y-4">
            <p className="text-sm text-emerald-800" role="status">{feedback}</p>
            <button className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white" onClick={() => navigate('/admin/login')} type="button">Continue to sign in</button>
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={(event) => void submit(event)}>
            <label className="block text-sm font-medium text-slate-700">
              Password (at least 12 characters)
              <input autoComplete="new-password" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" minLength={12} maxLength={128} onChange={(event) => setPassword(event.target.value)} required type="password" value={password} />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Confirm password
              <input autoComplete="new-password" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" minLength={12} maxLength={128} onChange={(event) => setConfirmation(event.target.value)} required type="password" value={confirmation} />
            </label>
            {errorMessage && <p className="text-sm text-red-700" role="alert">{errorMessage}</p>}
            <button className="w-full rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50" disabled={state.isLoading} type="submit">{state.isLoading ? 'Creating account…' : 'Create administrator account'}</button>
          </form>
        )}
      </section>
    </main>
  );
}
