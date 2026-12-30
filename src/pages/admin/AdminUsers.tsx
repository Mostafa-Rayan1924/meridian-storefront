import { useEffect, useState } from 'react';
import { admin } from '@/lib/api';
import type { Role, User } from '@/types';
import { getDB } from '@/lib/db';
import { useToast } from '@/context/ToastContext';
import { PageHead, Panel, Row, TableHead, SmallBtn, Field, EmptyRow } from '@/components/admin/kit';
import { StatusPill } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { initials, shortDate } from '@/lib/format';

type RowUser = User & { orders: number };

const blank = { name: '', email: '', phone: '', password: '', role: 'user' as Role };

export function AdminUsers() {
  const { push } = useToast();
  const [users, setUsers] = useState<RowUser[]>([]);
  const [form, setForm] = useState({ open: false, ...blank });
  const [busy, setBusy] = useState(false);
  const me = getDB().session?.userId;

  const reload = () => void admin.users().then(setUsers);
  useEffect(reload, []);

  const create = async () => {
    setBusy(true);
    try {
      await admin.createUser(form);
      push('User created');
      setForm({ open: false, ...blank });
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not create the user', 'error');
    } finally {
      setBusy(false);
    }
  };

  const setRole = async (id: string, role: Role) => {
    try {
      await admin.updateUser(id, { role });
      push('Role updated');
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not update the role', 'error');
    }
  };

  const remove = async (id: string) => {
    try {
      await admin.deleteUser(id);
      push('User deleted', 'info');
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not delete', 'error');
    }
  };

  return (
    <div>
      <PageHead title="Users" subtitle={`${users.length} accounts, including the seeded demo logins.`} action={<SmallBtn tone="ink" onClick={() => setForm({ open: true, ...blank })}>New user</SmallBtn>} />

      <Panel flush>
        <TableHead cols="sm:grid-cols-[1fr_140px_70px_120px_80px]" labels={['Account', 'Role', 'Orders', 'Joined', 'Actions']} />
        {users.map((u) => (
          <Row key={u._id} cols="sm:grid-cols-[1fr_140px_70px_120px_80px]">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink/[0.07] text-[10.5px] font-semibold text-ink-soft">{initials(u.name)}</span>
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] font-medium text-ink">
                  {u.name} {u._id === me && <span className="ml-1 rounded-full bg-accent-soft px-1.5 py-0.5 text-[9.5px] font-medium text-accent-dark">You</span>}
                </span>
                <span className="block truncate text-[11px] text-ink-mute">{u.email}</span>
              </span>
            </div>
            <span>
              <select
                value={u.role}
                onChange={(e) => void setRole(u._id, e.target.value as Role)}
                disabled={u._id === me}
                className="rounded-lg border border-line bg-surface px-2 py-1 text-[11.5px] capitalize text-ink-soft disabled:opacity-50"
              >
                <option value="user">user</option>
                <option value="manager">manager</option>
                <option value="admin">admin</option>
              </select>
            </span>
            <span className="text-[12.5px] text-ink-soft">{u.orders}</span>
            <span className="text-[12px] text-ink-soft">{shortDate(u.createdAt)}</span>
            <span>
              {u._id === me ? (
                <StatusPill tone="muted">Signed in</StatusPill>
              ) : (
                <SmallBtn tone="danger" onClick={() => void remove(u._id)}>Delete</SmallBtn>
              )}
            </span>
          </Row>
        ))}
        {users.length === 0 && <EmptyRow>No users.</EmptyRow>}
      </Panel>

      <Modal
        open={form.open}
        onClose={() => setForm({ open: false, ...blank })}
        title="New user"
        footer={
          <>
            <SmallBtn onClick={() => setForm({ open: false, ...blank })}>Cancel</SmallBtn>
            <SmallBtn tone="ink" disabled={busy} onClick={() => void create()}>{busy ? 'Creating…' : 'Create user'}</SmallBtn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Name"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Email"><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="field" /></Field>
            <Field label="Phone"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field" /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Password" hint="8+ characters"><input value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="field" /></Field>
            <Field label="Role">
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })} className="field capitalize">
                <option value="user">user</option>
                <option value="manager">manager</option>
                <option value="admin">admin</option>
              </select>
            </Field>
          </div>
        </div>
      </Modal>
    </div>
  );
}
