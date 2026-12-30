import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import { IconCheck } from '@/components/ui/Icons';

const steps = ['Your email', 'Reset code', 'New password'];

export function ForgotPassword() {
  const { push } = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [hint, setHint] = useState('');

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const sendCode = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      const res = await auth.forgetPassword(email);
      setHint(res.demoCode ?? '');
      setStep(1);
      push('Reset code sent');
    });
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await auth.verifyResetCode(code);
      setStep(2);
    });
  };

  const reset = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      if (password !== confirm) throw new Error('The two passwords do not match.');
      await auth.resetPassword(email, password);
      push('Password updated — sign in');
      navigate('/login');
    });
  };

  return (
    <div className="wrap py-14">
      <div className="mx-auto max-w-[440px]">
        <h1 className="text-[34px] leading-tight">Reset your password</h1>
        <p className="mt-2 text-[13.5px] text-ink-soft">Three steps, the same flow the API exposes.</p>

        <ol className="mt-7 flex items-center gap-2">
          {steps.map((label, i) => (
            <li key={label} className="flex flex-1 items-center gap-2">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-medium ${
                  i < step ? 'bg-accent text-solid-ink' : i === step ? 'bg-ink text-paper' : 'border border-line text-ink-mute'
                }`}
              >
                {i < step ? <IconCheck width={12} height={12} /> : i + 1}
              </span>
              <span className={`text-[11.5px] ${i === step ? 'text-ink' : 'text-ink-mute'}`}>{label}</span>
              {i < steps.length - 1 && <span className="h-px flex-1 bg-line" />}
            </li>
          ))}
        </ol>

        <div className="card mt-6 p-6">
          {step === 0 && (
            <form onSubmit={sendCode} className="space-y-4">
              <div>
                <label className="label" htmlFor="email">Account email</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" placeholder="omar@eshop.test" required />
              </div>
              {error && <p className="rounded-lg bg-sale/10 px-3 py-2 text-[12.5px] text-sale">{error}</p>}
              <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Sending…' : 'Send reset code'}</button>
            </form>
          )}

          {step === 1 && (
            <form onSubmit={verify} className="space-y-4">
              <p className="text-[13px] text-ink-soft">
                We sent a six-digit code to <span className="font-medium text-ink">{email}</span>.
              </p>
              <div>
                <label className="label" htmlFor="code">Reset code</label>
                <input
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="field text-center text-[18px] tracking-[0.4em]"
                  placeholder="000000"
                  inputMode="numeric"
                  maxLength={6}
                  required
                />
              </div>
              {hint && <p className="rounded-lg bg-paper px-3 py-2 text-[11.5px] text-ink-mute">Demo code: <span className="font-semibold text-ink">{hint}</span> (the real API prints it to the server log)</p>}
              {error && <p className="rounded-lg bg-sale/10 px-3 py-2 text-[12.5px] text-sale">{error}</p>}
              <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Checking…' : 'Verify code'}</button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={reset} className="space-y-4">
              <div>
                <label className="label" htmlFor="pw">New password</label>
                <input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="field" placeholder="8+ characters" required />
              </div>
              <div>
                <label className="label" htmlFor="pw2">Repeat it</label>
                <input id="pw2" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="field" required />
              </div>
              {error && <p className="rounded-lg bg-sale/10 px-3 py-2 text-[12.5px] text-sale">{error}</p>}
              <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Saving…' : 'Set new password'}</button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-[13px] text-ink-soft">
          <Link to="/login" className="font-medium text-ink underline-offset-4 hover:underline">Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}
