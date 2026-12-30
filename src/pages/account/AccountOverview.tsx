import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { addresses as addressesApi, orders as ordersApi } from '@/lib/api';
import type { Address, Order } from '@/types';
import { useWishlist } from '@/context/WishlistContext';
import { OrderCard } from '@/components/order/OrderCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { IconArrowRight, IconBox, IconHeart, IconTruck, IconUser } from '@/components/ui/Icons';
import { money } from '@/lib/format';

export function AccountOverview() {
  const { items } = useWishlist();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);

  useEffect(() => {
    void ordersApi.list().then(setOrders);
    void addressesApi.list().then(setAddresses);
  }, []);

  const spent = orders?.reduce((s, o) => s + o.totalOrderPrice, 0) ?? 0;
  const open = orders?.filter((o) => !o.isDelivered).length ?? 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: IconBox, label: 'Orders placed', value: orders ? String(orders.length) : '—', to: '/account/orders' },
          { icon: IconTruck, label: 'In progress', value: orders ? String(open) : '—', to: '/account/orders' },
          { icon: IconHeart, label: 'Saved items', value: String(items.length), to: '/wishlist' },
        ].map(({ icon: Icon, label, value, to }) => (
          <Link key={label} to={to} className="card group p-5 transition hover:border-ink/20">
            <Icon width={19} height={19} className="text-accent" />
            <p className="mt-3 font-display text-[28px] leading-none">{value}</p>
            <p className="mt-1 flex items-center gap-1 text-[12px] text-ink-mute">
              {label}
              <IconArrowRight width={12} height={12} className="opacity-0 transition group-hover:opacity-100" />
            </p>
          </Link>
        ))}
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-medium">Latest order</h2>
          <Link to="/account/orders" className="text-[12px] text-ink-soft hover:text-ink">All orders</Link>
        </div>
        <div className="mt-4">
          {!orders ? (
            <Skeleton className="h-24 w-full rounded-card" />
          ) : orders.length === 0 ? (
            <p className="rounded-xl bg-paper px-4 py-6 text-center text-[13px] text-ink-mute">No orders yet.</p>
          ) : (
            <OrderCard order={orders[0]} />
          )}
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-medium">Delivery addresses</h2>
            <Link to="/account/addresses" className="text-[12px] text-ink-soft hover:text-ink">Manage</Link>
          </div>
          {addresses.length === 0 ? (
            <p className="mt-4 text-[13px] text-ink-mute">No addresses saved yet.</p>
          ) : (
            <ul className="mt-3 space-y-2.5 text-[12.5px] text-ink-soft">
              {addresses.slice(0, 2).map((a) => (
                <li key={a._id} className="rounded-xl bg-paper px-3.5 py-2.5">
                  <span className="font-medium text-ink">{a.alias}</span> · {a.details}, {a.city}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-medium">Lifetime spend</h2>
            <Link to="/account/profile" className="text-[12px] text-ink-soft hover:text-ink"><IconUser width={14} height={14} /></Link>
          </div>
          <p className="mt-4 font-display text-[32px] leading-none">{money(spent)}</p>
          <p className="mt-1.5 text-[12px] text-ink-mute">Across {orders?.length ?? 0} orders in this demo account.</p>
        </div>
      </div>
    </div>
  );
}
