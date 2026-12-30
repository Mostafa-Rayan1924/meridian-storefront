import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { admin, type AdminOrderRow } from '@/lib/api';
import { useToast } from '@/context/ToastContext';
import { PageHead, Panel, Row, TableHead, SmallBtn, EmptyRow } from '@/components/admin/kit';
import { StatusPill } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { money, shortDate } from '@/lib/format';

const filters = [
  { key: 'all', label: 'All' },
  { key: 'unpaid', label: 'Awaiting payment' },
  { key: 'shipping', label: 'On the way' },
  { key: 'delivered', label: 'Delivered' },
] as const;

export function AdminOrders() {
  const { push } = useToast();
  const [rows, setRows] = useState<AdminOrderRow[] | null>(null);
  const [filter, setFilter] = useState<(typeof filters)[number]['key']>('all');
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async (f: typeof filter) => {
    const list = await admin.orders(f);
    setRows(list);
  }, []);

  useEffect(() => {
    setRows(null);
    void load(filter);
  }, [filter, load]);

  const act = async (id: string, kind: 'paid' | 'delivered') => {
    setBusy(id);
    try {
      if (kind === 'paid') await admin.markPaid(id);
      else await admin.markDelivered(id);
      push(kind === 'paid' ? 'Order marked paid' : 'Order marked delivered');
      await load(filter);
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not update the order', 'error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <PageHead title="Orders" subtitle="Every order in the store, newest first." />

      <div className="mb-4 flex flex-wrap gap-1.5">
        {filters.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`rounded-full border px-3 py-1.5 text-[12px] transition ${
              filter === f.key ? 'border-ink bg-ink text-paper' : 'border-line bg-surface text-ink-soft hover:border-ink/30'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <Panel flush>
        <TableHead cols="sm:grid-cols-[80px_1fr_110px_120px_190px]" labels={['Order', 'Customer', 'Total', 'Status', 'Actions']} />
        {!rows && <div className="space-y-2 p-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>}
        {rows && rows.length === 0 && <EmptyRow>No orders with this status.</EmptyRow>}
        {rows?.map((o) => (
          <Row key={o._id} cols="sm:grid-cols-[80px_1fr_110px_120px_190px]">
            <Link to={`/admin/orders/${o._id}`} className="text-[12px] font-medium text-ink underline-offset-4 hover:underline">
              #{o._id.replace('ord_', '')}
            </Link>
            <span className="min-w-0">
              <span className="block truncate text-[12.5px] text-ink">{o.customer.name}</span>
              <span className="block truncate text-[11px] text-ink-mute">{shortDate(o.createdAt)} · {o.cartItems.length} item{o.cartItems.length === 1 ? '' : 's'}</span>
            </span>
            <span className="text-[12.5px] font-medium">
              <span className="mr-1 text-ink-mute sm:hidden">Total</span>
              {money(o.totalOrderPrice)}
            </span>
            <span><StatusPill tone={o.isDelivered ? 'ok' : o.isPaid ? 'info' : 'warn'}>{o.isDelivered ? 'Delivered' : o.isPaid ? 'On the way' : 'Unpaid'}</StatusPill></span>
            <span className="flex flex-wrap gap-1.5">
              {!o.isPaid && <SmallBtn tone="ink" disabled={busy === o._id} onClick={() => void act(o._id, 'paid')}>Mark paid</SmallBtn>}
              {o.isPaid && !o.isDelivered && <SmallBtn disabled={busy === o._id} onClick={() => void act(o._id, 'delivered')}>Mark delivered</SmallBtn>}
              <Link to={`/admin/orders/${o._id}`} className="rounded-full border border-line px-3 py-1.5 text-[11.5px] text-ink-soft transition hover:border-ink/30 hover:text-ink">
                Open
              </Link>
            </span>
          </Row>
        ))}
      </Panel>
    </div>
  );
}
