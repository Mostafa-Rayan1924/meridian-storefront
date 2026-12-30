import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { admin } from '@/lib/api';
import type { Order } from '@/types';
import { useToast } from '@/context/ToastContext';
import { PageHead, Panel, SmallBtn } from '@/components/admin/kit';
import { StatusPill } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { IconCheck } from '@/components/ui/Icons';
import { longDate, money } from '@/lib/format';

type Row = Order & { customer: { name: string; email: string; phone: string } };

export function AdminOrderDetail() {
  const { id = '' } = useParams();
  const { push } = useToast();
  const [order, setOrder] = useState<Row | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setOrder(await admin.order(id));
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const act = async (kind: 'paid' | 'delivered') => {
    setBusy(true);
    try {
      if (kind === 'paid') await admin.markPaid(id);
      else await admin.markDelivered(id);
      push(kind === 'paid' ? 'Order marked paid' : 'Order marked delivered');
      await load();
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not update the order', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (!order) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-40 w-full rounded-card" />
      </div>
    );
  }

  const steps = [
    { label: 'Order placed', date: order.createdAt, done: true },
    { label: 'Payment confirmed', date: order.paidAt ?? undefined, done: order.isPaid },
    { label: 'Delivered', date: order.deliveredAt ?? undefined, done: order.isDelivered },
  ];

  return (
    <div>
      <Link to="/admin/orders" className="text-[12px] text-ink-soft underline-offset-4 hover:text-ink hover:underline">← Orders</Link>
      <div className="mt-3">
        <PageHead
          title={`Order #${order._id.replace('ord_', '')}`}
          subtitle={`Placed ${longDate(order.createdAt)} · ${order.customer.name}`}
          action={
            <div className="flex gap-2">
              {!order.isPaid && <SmallBtn tone="ink" disabled={busy} onClick={() => void act('paid')}>Mark paid</SmallBtn>}
              {order.isPaid && !order.isDelivered && <SmallBtn tone="ink" disabled={busy} onClick={() => void act('delivered')}>Mark delivered</SmallBtn>}
              <StatusPill tone={order.isDelivered ? 'ok' : order.isPaid ? 'info' : 'warn'}>
                {order.isDelivered ? 'Delivered' : order.isPaid ? 'On the way' : 'Unpaid'}
              </StatusPill>
            </div>
          }
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <Panel title="Items" flush>
            {order.cartItems.map((item) => (
              <div key={`${item.product}-${item.color ?? ''}`} className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-0">
                <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-photo">
                  <img src={item.imageCover} alt="" className="shot h-full w-full object-contain p-1" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium text-ink">{item.title}</p>
                  <p className="text-[11px] text-ink-mute">Qty {item.quantity}{item.color ? ` · ${item.color}` : ''}</p>
                </div>
                <span className="text-[12.5px] font-medium">{money(item.price * item.quantity)}</span>
              </div>
            ))}
          </Panel>

          <Panel title="Progress">
            <ol className="space-y-4">
              {steps.map((s, i) => (
                <li key={s.label} className="flex gap-3">
                  <span className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${s.done ? 'bg-accent text-solid-ink' : 'border border-line text-ink-mute'}`}>
                    {s.done ? <IconCheck width={11} height={11} /> : i + 1}
                  </span>
                  <div>
                    <p className={`text-[12.5px] ${s.done ? 'font-medium text-ink' : 'text-ink-mute'}`}>{s.label}</p>
                    {s.date && <p className="text-[11px] text-ink-mute">{longDate(s.date)}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title="Customer">
            <p className="text-[12.5px] font-medium text-ink">{order.customer.name}</p>
            <p className="mt-1 text-[11.5px] text-ink-mute">{order.customer.email}</p>
            <p className="text-[11.5px] text-ink-mute">{order.customer.phone}</p>
          </Panel>

          <Panel title="Delivery address">
            <p className="text-[12.5px] leading-relaxed text-ink-soft">
              {order.shippingAddress.details}<br />
              {order.shippingAddress.city} {order.shippingAddress.postalCode}<br />
              {order.shippingAddress.phone}
            </p>
          </Panel>

          <Panel title="Payment">
            <dl className="space-y-2 text-[12.5px]">
              <div className="flex justify-between"><dt className="text-ink-soft">Method</dt><dd>Cash on delivery</dd></div>
              <div className="flex justify-between"><dt className="text-ink-soft">Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-accent-dark"><dt>Coupon {order.coupon}</dt><dd>−{money(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-ink-soft">Delivery</dt><dd>{order.shipping === 0 ? 'Free' : money(order.shipping)}</dd></div>
              <div className="flex justify-between border-t border-line pt-2 text-[13.5px] font-semibold"><dt>Total</dt><dd>{money(order.totalOrderPrice)}</dd></div>
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  );
}
