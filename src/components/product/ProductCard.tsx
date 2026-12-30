import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useLookups } from '@/context/LookupContext';
import { Badge } from '@/components/ui/Badge';
import { Price } from '@/components/ui/Price';
import { Rating } from '@/components/ui/Rating';
import { IconBag, IconHeart } from '@/components/ui/Icons';

export function ProductCard({ product, compact = false }: { product: Product; compact?: boolean }) {
  const { brandName } = useLookups();
  const { add } = useCart();
  const { ids, toggle } = useWishlist();
  const [adding, setAdding] = useState(false);
  const saved = ids.includes(product._id);
  const onSale = !!product.priceAfterDiscount;
  const soldOut = product.quantity <= 0;

  const quickAdd = async () => {
    setAdding(true);
    try {
      await add(product._id, 1, product.colors[0]);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="group relative">
      <div className="relative">
        <Link to={`/products/${product.slug}`} className="block focus-visible:outline-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-[#F1ECE3]">
            <img
              src={product.imageCover}
              alt={product.title}
              loading="lazy"
              className="shot h-full w-full object-contain p-6 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
            <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
              {onSale && <Badge>−{Math.round(100 - ((product.priceAfterDiscount ?? product.price) / product.price) * 100)}%</Badge>}
              {soldOut && <Badge tone="neutral">Sold out</Badge>}
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => void toggle(product._id)}
          aria-label={saved ? `Remove ${product.title} from saved items` : `Save ${product.title}`}
          aria-pressed={saved}
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition ${
            saved ? 'border-transparent bg-ink text-paper' : 'border-white/70 bg-white/85 text-ink-soft hover:text-ink'
          }`}
        >
          <IconHeart width={16} height={16} fill={saved ? 'currentColor' : 'none'} />
        </button>

        {!soldOut && (
          <button
            type="button"
            onClick={() => void quickAdd()}
            disabled={adding}
            className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-full bg-ink/95 py-2.5 text-[13px] font-medium text-paper shadow-lift transition-all duration-300 hover:bg-ink sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
          >
            <IconBag width={15} height={15} />
            {adding ? 'Adding…' : 'Add to bag'}
          </button>
        )}
      </div>

      <div className="mt-3.5">
        <p className="text-[11px] uppercase tracking-[0.12em] text-ink-mute">{brandName(product.brand)}</p>
        <Link to={`/products/${product.slug}`} className="mt-1 block">
          <h3 className={`font-medium leading-snug text-ink transition hover:text-accent-dark ${compact ? 'text-[14px]' : 'text-[15px]'}`}>
            {product.title}
          </h3>
        </Link>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
          <Price value={product.priceAfterDiscount ?? product.price} compareAt={product.priceAfterDiscount ? product.price : undefined} />
          <Rating value={product.ratingsAverage} count={product.ratingsQuantity} size={12} />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ items, compact = false }: { items: Product[]; compact?: boolean }) {
  return (
    <div className={`grid gap-x-4 gap-y-9 sm:gap-x-6 ${compact ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-3'}`}>
      {items.map((p) => (
        <ProductCard key={p._id} product={p} compact={compact} />
      ))}
    </div>
  );
}
