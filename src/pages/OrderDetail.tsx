import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orders as ordersApi } from '@/lib/api';
import type { Order } from '@/types';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusPill } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { IconCheck } from '@/components/ui/Icons';
import { longDate, money } from '@/lib/format';

export function OrderDetail() {
  const { id = '' } = useParams();
  const { add } = useCart();
  const { push } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    void ordersApi
      .getOne(id)
      .then(setOrder)
      .catch((e) => setError(e instanceof Error ? e.message : 'Could not load the order'));
  }, [id]);

  if (error) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="text-3xl">Order unavailable</h1>
        <p className="mt-2 text-sm text-ink-soft">{error}</p>
        <Link to="/orders" className="btn-primary mt-6">Back to orders</Link>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="wrap space-y-4 py-10">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-32 w-full rounded-card" />
        <Skeleton className="h-56 w-full rounded-card" />
      </div>
    );
  }

  const steps = [
    { label: 'Order placed', date: order.createdAt, done: true },
    { label: 'Payment confirmed', date: order.paidAt ?? undefined, done: order.isPaid },
    { label: 'Delivered', date: order.deliveredAt ?? undefined, done: order.isDelivered },
  ];

  const reorder = async () => {
    for (const item of order.cartItems) {
      await add(item.product, item.quantity, item.color);
    }
    push('Items added back to your bag');
  };

  return (
    <div className="wrap py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Orders', to: '/orders' }, { label: `#${order._id.replace('ord_', '')}` }]} />

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[30px] leading-tight sm:text-[36px]">Order #{order._id.replace('ord_', '')}</h1>
          <p className="mt-1.5 text-[13px] text-ink-soft">Placed {longDate(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill tone={order.isDelivered ? 'ok' : order.isPaid ? 'info' : 'warn'}>
            {order.isDelivered ? 'Delivered' : order.isPaid ? 'On the way' : 'Awaiting payment'}
          </StatusPill>
          <button type="button" onClick={() => void reorder()} className="btn-ghost px-4 py-2 text-[12.5px]">Reorder</button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="text-[15px] font-medium">Progress</h2>
            <ol className="mt-5 space-y-5">
              {steps.map((s, i) => (
                <li key={s.label} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] ${s.done ? 'bg-accent text-solid-ink' : 'border border-line bg-surface text-ink-mute'}`}>
                      {s.done ? <IconCheck width={13} height={13} /> : i + 1}
                    </span>
                    {i < steps.length - 1 && <span className={`mt-1 h-8 w-px ${steps[i + 1].done ? 'bg-accent/40' : 'bg-line'}`} />}
                  </div>
                  <div className="pb-1">
                    <p className={`text-[13px] ${s.done ? 'font-medium text-ink' : 'text-ink-mute'}`}>{s.label}</p>
                    {s.date && <p className="text-[11.5px] text-ink-mute">{longDate(s.date)}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="card overflow-hidden">
            <h2 className="border-b border-line px-5 py-4 text-[15px] font-medium">Items</h2>
            <ul className="divide-y divide-line">
              {order.cartItems.map((item) => (
                <li key={`${item.product}-${item.color ?? ''}`} className="flex items-center gap-4 px-5 py-4">
                  <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-photo">
                    <img src={item.imageCover} alt={item.title} className="shot h-full w-full object-contain p-1.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[11.5px] text-ink-mute">
                      Qty {item.quantity}
                      {item.color ? ` · ${item.color}` : ''}
                    </p>
                  </div>
                  <span className="text-[13px] font-medium">{money(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="card p-5">
            <h2 className="text-[15px] font-medium">Delivery address</h2>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">
              {order.shippingAddress.details}
              <br />
              {order.shippingAddress.city} {order.shippingAddress.postalCode}
              <br />
              {order.shippingAddress.phone}
            </p>
          </div>

          <div className="card p-5">
            <h2 className="text-[15px] font-medium">Payment</h2>
            <div className="mt-3 space-y-2.5 text-[13px]">
              <div className="flex justify-between"><span className="text-ink-soft">Method</span><span>Cash on delivery</span></div>
              <div className="flex justify-between"><span className="text-ink-soft">Subtotal</span><span>{money(order.subtotal)}</span></div>
              {order.discount > 0 && (
                <div className="flex justify-between text-accent-dark">
                  <span>Coupon {order.coupon}</span>
                  <span>−{money(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between"><span className="text-ink-soft">Delivery</span><span>{order.shipping === 0 ? 'Free' : money(order.shipping)}</span></div>
              <div className="flex justify-between border-t border-line pt-2.5 text-[15px] font-semibold">
                <span>Total</span>
                <span>{money(order.totalOrderPrice)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
