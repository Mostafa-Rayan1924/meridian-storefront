import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Modal } from '@/components/ui/Modal';

export function AccountProfile() {
  const { user, updateProfile, changePassword, deactivate } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '' });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [busy, setBusy] = useState<'profile' | 'password' | 'deactivate' | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('profile');
    try {
      await updateProfile(form);
      push('Profile updated');
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not save', 'error');
    } finally {
      setBusy(null);
    }
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) {
      push('The new passwords do not match', 'error');
      return;
    }
    setBusy('password');
    try {
      await changePassword(pw.current, pw.next);
      push('Password changed');
      setPw({ current: '', next: '', confirm: '' });
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not change the password', 'error');
    } finally {
      setBusy(null);
    }
  };

  const doDeactivate = async () => {
    setBusy('deactivate');
    try {
      await deactivate();
      push('Account deactivated', 'info');
      navigate('/');
    } finally {
      setBusy(null);
      setConfirmOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={saveProfile} className="card p-5">
        <h2 className="text-[15px] font-medium">Personal details</h2>
        <p className="mt-1 text-[12px] text-ink-mute">The name and phone on your orders and delivery notes.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone</label>
            <input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field" />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field" />
          </div>
        </div>
        <button type="submit" disabled={busy === 'profile'} className="btn-primary mt-5 px-5 py-2.5 text-[13px]">
          {busy === 'profile' ? 'Saving…' : 'Save changes'}
        </button>
      </form>

      <form onSubmit={savePassword} className="card p-5">
        <h2 className="text-[15px] font-medium">Password</h2>
        <p className="mt-1 text-[12px] text-ink-mute">At least 8 characters. The demo stores it in this browser only.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="current">Current</label>
            <input id="current" type="password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} className="field" autoComplete="current-password" />
          </div>
          <div>
            <label className="label" htmlFor="next">New</label>
            <input id="next" type="password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} className="field" autoComplete="new-password" />
          </div>
          <div>
            <label className="label" htmlFor="confirm">Repeat new</label>
            <input id="confirm" type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} className="field" autoComplete="new-password" />
          </div>
        </div>
        <button type="submit" disabled={busy === 'password' || !pw.current || !pw.next} className="btn-ghost mt-5 px-5 py-2.5 text-[13px]">
          {busy === 'password' ? 'Updating…' : 'Change password'}
        </button>
      </form>

      <div className="rounded-card border border-sale/25 bg-sale/[0.04] p-5">
        <h2 className="text-[15px] font-medium text-ink">Deactivate account</h2>
        <p className="mt-1 max-w-md text-[12.5px] leading-relaxed text-ink-soft">
          This signs you out and disables the login. Orders and reviews stay in the demo database.
        </p>
        <button type="button" onClick={() => setConfirmOpen(true)} className="mt-4 rounded-full border border-sale/40 px-4 py-2 text-[12.5px] font-medium text-sale transition hover:bg-sale/10">
          Deactivate my account
        </button>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Deactivate this account?"
        footer={
          <>
            <button type="button" onClick={() => setConfirmOpen(false)} className="btn-ghost px-4 py-2 text-[13px]">Keep it</button>
            <button type="button" onClick={() => void doDeactivate()} disabled={busy === 'deactivate'} className="btn bg-sale px-5 py-2 text-[13px] text-solid-ink hover:bg-sale/90">
              {busy === 'deactivate' ? 'Deactivating…' : 'Deactivate'}
            </button>
          </>
        }
      >
        You will be signed out and cannot sign back in with this account in the demo.
      </Modal>
    </div>
  );
}
