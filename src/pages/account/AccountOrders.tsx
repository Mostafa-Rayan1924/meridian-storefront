import { useEffect, useState } from 'react';
import { orders as ordersApi } from '@/lib/api';
import type { Order } from '@/types';
import { OrderCard } from '@/components/order/OrderCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconBox } from '@/components/ui/Icons';

export function AccountOrders() {
  const [list, setList] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState<'all' | 'open' | 'delivered'>('all');

  useEffect(() => {
    void ordersApi.list().then(setList);
  }, []);

  const filtered = (list ?? []).filter((o) =>
    filter === 'all' ? true : filter === 'delivered' ? o.isDelivered : !o.isDelivered,
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[18px] font-medium">Orders</h2>
        <div className="flex gap-1 rounded-full border border-line bg-surface p-1">
          {(['all', 'open', 'delivered'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1.5 text-[12px] capitalize transition ${filter === f ? 'bg-ink text-paper' : 'text-ink-soft hover:text-ink'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {!list && [0, 1].map((i) => <Skeleton key={i} className="h-24 w-full rounded-card" />)}
        {list && filtered.length === 0 && (
          <EmptyState icon={<IconBox width={20} height={20} />} title="Nothing here" body="No orders match this filter yet." action={{ label: 'Shop products', to: '/products' }} />
        )}
        {filtered.map((o) => <OrderCard key={o._id} order={o} />)}
      </div>
    </div>
  );
}
