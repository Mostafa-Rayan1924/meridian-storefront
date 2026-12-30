import { useEffect, useState } from 'react';
import { orders as ordersApi } from '@/lib/api';
import type { Order } from '@/types';
import { OrderCard } from '@/components/order/OrderCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Skeleton } from '@/components/ui/Skeleton';
import { IconBox } from '@/components/ui/Icons';

export function Orders() {
  const [list, setList] = useState<Order[] | null>(null);

  useEffect(() => {
    void ordersApi.list().then(setList);
  }, []);

  return (
    <div className="wrap py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Orders' }]} />
      <h1 className="mt-5 text-[32px] leading-tight sm:text-[38px]">Your orders</h1>
      <p className="mt-1.5 text-[13px] text-ink-soft">Everything you have ordered, newest first.</p>

      <div className="mt-8 space-y-3">
        {!list && [0, 1, 2].map((i) => <Skeleton key={i} className="h-24 w-full rounded-card" />)}
        {list && list.length === 0 && (
          <EmptyState
            icon={<IconBox width={22} height={22} />}
            title="No orders yet"
            body="Once you place an order it appears here with its status and delivery details."
            action={{ label: 'Start shopping', to: '/products' }}
          />
        )}
        {list?.map((o) => <OrderCard key={o._id} order={o} />)}
      </div>
    </div>
  );
}
