import { Link } from 'react-router-dom';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';
import { EmptyState } from '@/components/ui/EmptyState';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { IconHeart } from '@/components/ui/Icons';
import { money } from '@/lib/format';

export function Wishlist() {
  const { items, remove, loading } = useWishlist();
  const { add } = useCart();
  const total = items.reduce((s, p) => s + (p.priceAfterDiscount ?? p.price), 0);

  return (
    <div className="wrap py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Saved items' }]} />
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] leading-tight sm:text-[38px]">Saved for later</h1>
          <p className="mt-1.5 text-[13px] text-ink-soft">
            {loading ? 'Loading…' : `${items.length} item${items.length === 1 ? '' : 's'} · ${money(total)} if you take them all`}
          </p>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => items.forEach((p) => void add(p._id, 1, p.colors[0]))}
            className="btn-primary text-[13px]"
          >
            Move all to bag
          </button>
        )}
      </div>

      <div className="mt-8">
        {items.length === 0 && !loading ? (
          <EmptyState
            icon={<IconHeart width={22} height={22} />}
            title="Nothing saved yet"
            body="Tap the heart on any product to keep it here while you decide."
            action={{ label: 'Find something', to: '/products' }}
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4">
            {items.map((p) => (
              <div key={p._id} className="group">
                <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-[#F1ECE3]">
                  <Link to={`/products/${p.slug}`}>
                    <img src={p.imageCover} alt={p.title} className="shot h-full w-full object-contain p-6 transition-transform duration-500 group-hover:scale-[1.04]" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => void remove(p._id)}
                    className="absolute right-3 top-3 rounded-full border border-white/70 bg-white/90 p-2 text-ink-soft backdrop-blur transition hover:text-sale"
                    aria-label={`Remove ${p.title}`}
                  >
                    <IconHeart width={15} height={15} fill="currentColor" />
                  </button>
                </div>
                <h3 className="mt-3 text-[14px] font-medium leading-snug">{p.title}</h3>
                <p className="mt-1 text-[13px] font-semibold">{money(p.priceAfterDiscount ?? p.price)}</p>
                <button
                  type="button"
                  onClick={() => void add(p._id, 1, p.colors[0])}
                  className="mt-2 w-full rounded-full border border-line bg-surface py-2 text-[12px] font-medium text-ink transition hover:border-ink/30"
                >
                  Add to bag
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
