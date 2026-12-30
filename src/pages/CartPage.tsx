import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { addresses as addressesApi, coupons as couponsApi, orders as ordersApi } from '@/lib/api';
import type { Address } from '@/types';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { EmptyState } from '@/components/ui/EmptyState';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { IconBag, IconTrash } from '@/components/ui/Icons';
import { money } from '@/lib/format';

export function CartPage() {
  const { cart, lines, totals, setQuantity, remove, clear, applyCoupon, removeCoupon } = useCart();
  const { user } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [couponList, setCouponList] = useState<{ _id: string; name: string; discount: number; expired: boolean }[]>([]);
  const [addressList, setAddressList] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void couponsApi.list().then(setCouponList);
  }, []);

  useEffect(() => {
    if (!user) return;
    void addressesApi.list().then((list) => {
      setAddressList(list);
      setAddressId((current) => current || list[0]?._id || '');
    });
  }, [user]);

  const apply = async (value: string) => {
    if (!value.trim()) return;
    try {
      await applyCoupon(value);
      setCode('');
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not apply that coupon', 'error');
    }
  };

  const placeOrder = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    setBusy(true);
    try {
      const order = await ordersApi.create(addressId);
      push('Order placed');
      navigate(`/orders/${order._id}`);
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not place the order', 'error');
    } finally {
      setBusy(false);
    }
  };

  if (cart.cartItems.length === 0) {
    return (
      <div className="wrap py-10">
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Bag' }]} />
        <div className="mt-8">
          <EmptyState
            icon={<IconBag width={22} height={22} />}
            title="Your bag is empty"
            body="Saved items stay here between visits. Add something from the catalogue and it will show up in this list."
            action={{ label: 'Browse products', to: '/products' }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="wrap py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Bag' }]} />

      <div className="mt-5 flex items-end justify-between">
        <h1 className="text-[32px] leading-tight sm:text-[38px]">Your bag</h1>
        <button type="button" onClick={() => void clear()} className="text-[12px] text-ink-mute underline-offset-4 hover:text-ink hover:underline">
          Empty bag
        </button>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <ul className="divide-y divide-line border-y border-line">
          {lines.map(({ item, product }) => (
            <li key={item._id} className="flex gap-4 py-5">
              <Link to={`/products/${product?.slug ?? item.product}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F1ECE3]">
                <img src={product?.imageCover ?? ''} alt={product?.title ?? ''} className="shot h-full w-full object-contain p-2" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium text-ink">{product?.title ?? 'Product'}</p>
                    {item.color && <p className="mt-0.5 text-[12px] text-ink-mute">Colour: {item.color}</p>}
                  </div>
                  <button type="button" onClick={() => void remove(item._id)} className="rounded-full p-1.5 text-ink-mute transition hover:bg-ink/5 hover:text-sale" aria-label="Remove item">
                    <IconTrash width={16} height={16} />
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <QuantityStepper value={item.quantity} onChange={(n) => void setQuantity(item._id, n)} compact />
                  <div className="text-right">
                    <p className="text-[14px] font-semibold text-ink">{money(item.price * item.quantity)}</p>
                    <p className="text-[11px] text-ink-mute">{money(item.price)} each</p>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="card p-5">
            <h2 className="text-[16px] font-medium">Summary</h2>

            <div className="mt-4 space-y-2.5 text-[13px]">
              <Row label={`Subtotal (${totals.count} item${totals.count === 1 ? '' : 's'})`} value={money(totals.subtotal)} />
              {totals.discount > 0 && <Row label={`Coupon ${cart.coupon?.name}`} value={`−${money(totals.discount)}`} accent />}
              <Row label="Delivery" value={totals.shipping === 0 ? 'Free' : money(totals.shipping)} />
              <div className="border-t border-line pt-2.5">
                <Row label="Total" value={money(totals.total)} strong />
              </div>
            </div>

            <div className="mt-5">
              {cart.coupon ? (
                <div className="flex items-center justify-between rounded-xl bg-accent-soft px-3.5 py-2.5 text-[12.5px] text-accent-dark">
                  <span>{cart.coupon.name} applied · {cart.coupon.discount}% off</span>
                  <button type="button" onClick={() => void removeCoupon()} className="text-[11px] underline underline-offset-2">Remove</button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2">
                    <input
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      placeholder="Coupon code"
                      aria-label="Coupon code"
                      className="field text-[13px] uppercase"
                    />
                    <button type="button" onClick={() => void apply(code)} className="btn-ghost shrink-0 px-4 text-[13px]">Apply</button>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {couponList.filter((c) => !c.expired).map((c) => (
                      <button
                        key={c._id}
                        type="button"
                        onClick={() => void apply(c.name)}
                        className="rounded-full border border-dashed border-line px-2.5 py-1 text-[11px] text-ink-soft transition hover:border-ink/40 hover:text-ink"
                      >
                        {c.name} · {c.discount}%
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {user && addressList.length > 0 && (
              <div className="mt-5">
                <label className="label" htmlFor="address">Deliver to</label>
                <select id="address" value={addressId} onChange={(e) => setAddressId(e.target.value)} className="field text-[13px]">
                  {addressList.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.alias} — {a.details}, {a.city}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button type="button" onClick={() => void placeOrder()} disabled={busy} className="btn-primary mt-5 w-full">
              {busy ? 'Placing order…' : user ? 'Place order' : 'Sign in to order'}
            </button>
            <p className="mt-2.5 text-center text-[11px] leading-relaxed text-ink-mute">
              No payment step in this demo — the order is created straight from the bag and appears under your orders.
            </p>
            <Link to="/products" className="mt-4 block text-center text-[12px] text-ink-soft underline-offset-4 hover:text-ink hover:underline">
              Continue shopping
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value, strong, accent }: { label: string; value: string; strong?: boolean; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={strong ? 'text-[13px] font-medium text-ink' : 'text-ink-soft'}>{label}</span>
      <span className={`${strong ? 'text-[16px] font-semibold text-ink' : accent ? 'text-accent-dark' : 'text-ink'} ${accent ? 'font-medium' : ''}`}>
        {value}
      </span>
    </div>
  );
}
