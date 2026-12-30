import { useEffect, useState } from 'react';
import { admin } from '@/lib/api';
import type { Coupon } from '@/types';
import { getDB } from '@/lib/db';
import { useToast } from '@/context/ToastContext';
import { PageHead, Panel, Row, TableHead, SmallBtn, Field, EmptyRow } from '@/components/admin/kit';
import { StatusPill } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { shortDate } from '@/lib/format';

export function AdminCoupons() {
  const { push } = useToast();
  const [list, setList] = useState<Coupon[]>([]);
  const [form, setForm] = useState({ open: false, name: '', discount: '10', expire: '2027-06-30' });
  const [busy, setBusy] = useState(false);

  const reload = () => setList(getDB().coupons.slice());
  useEffect(reload, []);

  const create = async () => {
    setBusy(true);
    try {
      await admin.createCoupon({ name: form.name, discount: Number(form.discount), expire: new Date(form.expire).toISOString() });
      push('Coupon created');
      setForm({ ...form, open: false, name: '' });
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not create the coupon', 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await admin.deleteCoupon(id);
      push('Coupon deleted', 'info');
      reload();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not delete', 'error');
    }
  };

  return (
    <div>
      <PageHead title="Coupons" subtitle="Percentage codes the cart accepts at checkout." action={<SmallBtn tone="ink" onClick={() => setForm({ ...form, open: true })}>New coupon</SmallBtn>} />

      <Panel flush>
        <TableHead cols="sm:grid-cols-[1fr_90px_130px_100px_90px]" labels={['Code', 'Discount', 'Expires', 'Status', 'Actions']} />
        {list.map((c) => {
          const expired = +new Date(c.expire) < Date.now();
          return (
            <Row key={c._id} cols="sm:grid-cols-[1fr_90px_130px_100px_90px]">
              <span className="font-mono text-[12.5px] font-medium tracking-wide text-ink">{c.name}</span>
              <span className="text-[12.5px] text-ink-soft">{c.discount}%</span>
              <span className="text-[12.5px] text-ink-soft">{shortDate(c.expire)}</span>
              <span><StatusPill tone={expired ? 'muted' : 'ok'}>{expired ? 'Expired' : 'Active'}</StatusPill></span>
              <span><SmallBtn tone="danger" onClick={() => void remove(c._id)}>Delete</SmallBtn></span>
            </Row>
          );
        })}
        {list.length === 0 && <EmptyRow>No coupons.</EmptyRow>}
      </Panel>

      <Modal
        open={form.open}
        onClose={() => setForm({ ...form, open: false })}
        title="New coupon"
        footer={
          <>
            <SmallBtn onClick={() => setForm({ ...form, open: false })}>Cancel</SmallBtn>
            <SmallBtn tone="ink" disabled={busy} onClick={() => void create()}>{busy ? 'Creating…' : 'Create'}</SmallBtn>
          </>
        }
      >
        <div className="space-y-3">
          <Field label="Code" hint="Letters and numbers, shown in capitals"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value.toUpperCase() })} className="field uppercase" placeholder="SPRING20" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Discount %"><input type="number" value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="field" /></Field>
            <Field label="Expires"><input type="date" value={form.expire} onChange={(e) => setForm({ ...form, expire: e.target.value })} className="field" /></Field>
          </div>
        </div>
      </Modal>
    </div>
  );
}
