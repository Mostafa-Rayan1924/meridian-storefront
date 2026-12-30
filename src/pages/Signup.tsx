import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

export function Signup() {
  const { signup } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', passwordConfirm: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await signup(form);
      push(`Welcome, ${user.name.split(' ')[0]}`);
      navigate('/account', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the account');
    } finally {
      setBusy(false);
    }
  };

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="wrap py-14">
      <div className="mx-auto max-w-[460px]">
        <h1 className="text-[34px] leading-tight">Create an account</h1>
        <p className="mt-2 text-[13.5px] text-ink-soft">One account for orders, saved items and addresses.</p>

        <form onSubmit={submit} className="card mt-7 space-y-4 p-6">
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" value={form.name} onChange={set('name')} className="field" placeholder="Omar Fathy" required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" value={form.email} onChange={set('email')} className="field" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="label" htmlFor="phone">Phone</label>
              <input id="phone" value={form.phone} onChange={set('phone')} className="field" placeholder="01xxxxxxxxx" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="password">Password</label>
              <input id="password" type="password" value={form.password} onChange={set('password')} className="field" placeholder="8+ characters" required />
            </div>
            <div>
              <label className="label" htmlFor="confirm">Repeat password</label>
              <input id="confirm" type="password" value={form.passwordConfirm} onChange={set('passwordConfirm')} className="field" required />
            </div>
          </div>
          {error && <p className="rounded-lg bg-sale/10 px-3 py-2 text-[12.5px] text-sale">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Creating…' : 'Create account'}
          </button>
          <p className="text-center text-[11.5px] leading-relaxed text-ink-mute">
            Signups are always created as a normal customer — the role never comes from the form, exactly like the API.
          </p>
        </form>

        <p className="mt-6 text-center text-[13px] text-ink-soft">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-ink underline-offset-4 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
