import { Link } from 'react-router-dom';
import type { Order } from '@/types';
import { StatusPill } from '@/components/ui/Badge';
import { money, shortDate } from '@/lib/format';
import { IconChevronRight } from '@/components/ui/Icons';

export function orderStatus(order: Order) {
  if (order.isDelivered) return { tone: 'ok' as const, label: 'Delivered' };
  if (order.isPaid) return { tone: 'info' as const, label: 'On the way' };
  return { tone: 'warn' as const, label: 'Awaiting payment' };
}

export function OrderCard({ order }: { order: Order }) {
  const status = orderStatus(order);
  const count = order.cartItems.reduce((s, i) => s + i.quantity, 0);

  return (
    <Link
      to={`/orders/${order._id}`}
      className="group flex flex-col gap-4 rounded-card border border-line bg-surface p-4 transition hover:border-ink/20 hover:shadow-card sm:flex-row sm:items-center sm:p-5"
    >
      <div className="flex -space-x-3">
        {order.cartItems.slice(0, 3).map((item) => (
          <span key={item.product} className="h-14 w-14 overflow-hidden rounded-xl border border-line bg-[#F1ECE3]">
            <img src={item.imageCover} alt={item.title} className="shot h-full w-full object-contain p-1.5" />
          </span>
        ))}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[13px] font-medium text-ink">Order #{order._id.replace('ord_', '')}</p>
          <StatusPill tone={status.tone}>{status.label}</StatusPill>
        </div>
        <p className="mt-1 truncate text-[12px] text-ink-mute">
          {shortDate(order.createdAt)} · {count} item{count === 1 ? '' : 's'} · {order.cartItems.map((i) => i.title).slice(0, 2).join(', ')}
          {order.cartItems.length > 2 ? '…' : ''}
        </p>
      </div>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <span className="text-[15px] font-semibold text-ink">{money(order.totalOrderPrice)}</span>
        <IconChevronRight width={16} height={16} className="text-ink-mute transition group-hover:translate-x-0.5 group-hover:text-ink" />
      </div>
    </Link>
  );
}
