import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export function Login() {
  const { login } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await login(email, password);
      push(`Welcome back, ${user.name.split(' ')[0]}`);
      const fallback = user.role === 'user' ? '/account' : '/admin';
      navigate(location.state?.from ?? fallback, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wrap py-14">
      <div className="mx-auto max-w-[420px]">
        <h1 className="text-[34px] leading-tight">Sign in</h1>
        <p className="mt-2 text-[13.5px] text-ink-soft">Your bag, saved items and orders are waiting.</p>

        <form onSubmit={submit} className="card mt-7 space-y-4 p-6">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="you@example.com" autoComplete="email" required />
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <label className="label" htmlFor="password">Password</label>
              <Link to="/forgot-password" className="mb-1.5 text-[11.5px] text-ink-soft underline-offset-4 hover:text-ink hover:underline">Forgot?</Link>
            </div>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" placeholder="••••••••" autoComplete="current-password" required />
          </div>
          {error && <p className="rounded-lg bg-sale/10 px-3 py-2 text-[12.5px] text-sale">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-4 rounded-card border border-dashed border-line bg-surface/60 px-4 py-3.5 text-[12px] text-ink-soft">
          <p className="font-medium text-ink">Demo accounts</p>
          <p className="mt-1.5">Customer — omar@eshop.test / User@12345</p>
          <p>Admin — admin@eshop.test / Admin@12345</p>
          <button
            type="button"
            onClick={() => { setEmail('omar@eshop.test'); setPassword('User@12345'); }}
            className="mt-2 text-[11.5px] font-medium text-accent-dark underline-offset-4 hover:underline"
          >
            Fill the customer login
          </button>
        </div>

        <p className="mt-6 text-center text-[13px] text-ink-soft">
          New here?{' '}
          <Link to="/signup" className="font-medium text-ink underline-offset-4 hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
