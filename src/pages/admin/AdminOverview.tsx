import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { admin, type AdminOrderRow } from '@/lib/api';
import { PageHead, Panel, Stat, Row, SmallBtn, EmptyRow } from '@/components/admin/kit';
import { StatusPill } from '@/components/ui/Badge';
import { money, shortDate } from '@/lib/format';

type Stats = Awaited<ReturnType<typeof admin.stats>>;

export function AdminOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);

  useEffect(() => {
    void admin.stats().then(setStats);
    void admin.orders().then(setOrders);
  }, []);

  return (
    <div className="space-y-6">
      <PageHead title="Overview" subtitle="Everything that needs attention today." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Revenue" value={stats ? money(stats.revenue) : '—'} hint="All orders, cash on delivery" />
        <Stat label="Orders" value={stats ? String(stats.orders) : '—'} hint={stats ? `${stats.unpaid} awaiting payment` : ''} tone={stats && stats.unpaid > 0 ? 'warn' : undefined} />
        <Stat label="In progress" value={stats ? String(stats.shipping) : '—'} hint="Paid, not delivered" />
        <Stat label="Low stock" value={stats ? String(stats.lowStock) : '—'} hint="8 units or fewer" tone={stats && stats.lowStock > 0 ? 'warn' : undefined} />
      </div>

      <Panel title="Latest orders" action={<Link to="/admin/orders" className="text-[12px] text-ink-soft hover:text-ink">All orders</Link>} flush>
        {orders.length === 0 ? (
          <EmptyRow>No orders yet.</EmptyRow>
        ) : (
          orders.slice(0, 5).map((o) => (
            <Row key={o._id} cols="sm:grid-cols-[90px_1fr_120px_110px]">
              <span className="text-[12px] font-medium text-ink">#{o._id.replace('ord_', '')}</span>
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] text-ink">{o.customer.name}</span>
                <span className="block truncate text-[11px] text-ink-mute">{shortDate(o.createdAt)} · {o.cartItems.length} item{o.cartItems.length === 1 ? '' : 's'}</span>
              </span>
              <span className="text-[12.5px] font-medium">
                <span className="mr-1 text-ink-mute sm:hidden">Total</span>
                {money(o.totalOrderPrice)}
              </span>
              <span className="flex justify-start sm:justify-end">
                <StatusPill tone={o.isDelivered ? 'ok' : o.isPaid ? 'info' : 'warn'}>
                  {o.isDelivered ? 'Delivered' : o.isPaid ? 'On the way' : 'Unpaid'}
                </StatusPill>
              </span>
            </Row>
          ))
        )}
      </Panel>

      <div className="grid gap-4 sm:grid-cols-2">
        <Panel title="Catalogue">
          <dl className="space-y-2 text-[12.5px]">
            {([
              ['Products', stats?.products],
              ['Categories', stats?.categories],
              ['Subcategories', stats?.subcategories],
              ['Brands', stats?.brands],
              ['Users', stats?.users],
              ['Active coupons', stats?.coupons],
              ['Reviews', stats?.reviews],
            ] as [string, number | undefined][]).map(([label, value]) => (
              <div key={String(label)} className="flex items-center justify-between">
                <dt className="text-ink-soft">{label}</dt>
                <dd className="font-medium text-ink">{value ?? '—'}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel title="Quick actions">
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/products"><SmallBtn>Add or edit products</SmallBtn></Link>
            <Link to="/admin/orders"><SmallBtn>Update an order</SmallBtn></Link>
            <Link to="/admin/coupons"><SmallBtn>Create a coupon</SmallBtn></Link>
            <Link to="/admin/site"><SmallBtn>Edit the hero</SmallBtn></Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}
