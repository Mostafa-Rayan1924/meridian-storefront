import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { products as productsApi, reviews as reviewsApi } from '@/lib/api';
import type { Product, Review } from '@/types';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Price } from '@/components/ui/Price';
import { Rating } from '@/components/ui/Rating';
import { Badge } from '@/components/ui/Badge';
import { QuantityStepper } from '@/components/ui/QuantityStepper';
import { ProductGrid } from '@/components/product/ProductCard';
import { ReviewSection } from '@/components/product/ReviewSection';
import { Skeleton } from '@/components/ui/Skeleton';
import { IconBag, IconCheck, IconHeart, IconReturn, IconShield, IconTruck } from '@/components/ui/Icons';
import { money, shortDate } from '@/lib/format';

type Detailed = Omit<Product, 'category' | 'subcategory' | 'brand'> & {
  category: { name: string; slug: string };
  subcategory: { name: string; slug: string };
  brand: { name: string; slug: string };
  related: Product[];
};

export function ProductDetail() {
  const { slug = '' } = useParams();
  const { add } = useCart();
  const { ids, toggle } = useWishlist();
  const { user } = useAuth();
  const [product, setProduct] = useState<Detailed | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [active, setActive] = useState(0);
  const [color, setColor] = useState<string | undefined>();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<'description' | 'specs' | 'reviews'>('description');
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    try {
      const p = await productsApi.getOne(slug);
      setProduct(p);
      setColor(p.colors[0]);
      const r = await reviewsApi.list(p._id);
      setReviews(r);
    } catch {
      setNotFound(true);
    }
  }, [slug]);

  useEffect(() => {
    setProduct(null);
    setActive(0);
    setQty(1);
    setNotFound(false);
    void load();
  }, [load]);

  if (notFound) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="text-3xl">Product not found</h1>
        <p className="mt-2 text-sm text-ink-soft">It may have been removed from the catalogue.</p>
        <Link to="/products" className="btn-primary mt-6">Back to all products</Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="wrap grid gap-10 py-10 lg:grid-cols-2">
        <Skeleton className="aspect-square w-full rounded-card" />
        <div className="space-y-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-12 w-48" />
        </div>
      </div>
    );
  }

  const images = [product.imageCover, ...product.images];
  const saved = ids.includes(product._id);
  const onSale = !!product.priceAfterDiscount;
  const price = product.priceAfterDiscount ?? product.price;

  const addToCart = async () => {
    setAdding(true);
    try {
      await add(product._id, qty, color);
    } finally {
      setAdding(false);
    }
  };

  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.ratings === star).length,
  }));

  return (
    <div className="wrap py-8">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Shop all', to: '/products' },
          { label: product.category.name, to: `/categories/${product.category.slug}` },
          { label: product.title },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="relative aspect-square overflow-hidden rounded-card bg-[#F1ECE3]">
            <img src={images[active]} alt={product.title} className="shot h-full w-full object-contain p-10" />
            {onSale && <div className="absolute left-4 top-4"><Badge>Save {money(product.price - price)}</Badge></div>}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActive(i)}
                  className={`h-20 w-20 overflow-hidden rounded-xl border bg-[#F1ECE3] transition ${
                    active === i ? 'border-ink' : 'border-line hover:border-ink/30'
                  }`}
                  aria-label={`View image ${i + 1}`}
                >
                  <img src={src} alt="" className="shot h-full w-full object-contain p-2" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <Link to={`/brands/${product.brand.slug}`} className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink-mute transition hover:text-ink">
            {product.brand.name}
          </Link>
          <h1 className="mt-2 text-[30px] leading-tight sm:text-[38px]">{product.title}</h1>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <button type="button" onClick={() => { setTab('reviews'); document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}>
              <Rating value={product.ratingsAverage} count={product.ratingsQuantity} size={15} />
            </button>
            <span className="text-[12px] text-ink-mute">·</span>
            <span className="text-[12px] text-ink-soft">{product.sold} sold</span>
            {product.quantity > 0 ? (
              <span className="inline-flex items-center gap-1.5 text-[12px] text-accent-dark">
                <IconCheck width={13} height={13} /> In stock
              </span>
            ) : (
              <span className="text-[12px] text-sale">Out of stock</span>
            )}
          </div>

          <div className="mt-5 flex items-end gap-3">
            <Price value={price} compareAt={onSale ? product.price : undefined} size="lg" />
            {onSale && <span className="mb-1 rounded-full bg-sale/10 px-2 py-0.5 text-[11px] font-medium text-sale">Limited offer</span>}
          </div>

          <p className="mt-5 max-w-lg text-[14px] leading-relaxed text-ink-soft">{product.description}</p>

          {product.colors.length > 0 && (
            <div className="mt-6">
              <p className="label">Colour <span className="font-normal text-ink-mute">— {color}</span></p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`rounded-full border px-3.5 py-1.5 text-[12.5px] transition ${
                      color === c ? 'border-ink bg-ink text-paper' : 'border-line text-ink-soft hover:border-ink/30'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} max={Math.max(1, product.quantity)} />
            <button type="button" onClick={() => void addToCart()} disabled={adding || product.quantity <= 0} className="btn-primary min-w-[180px] flex-1 sm:flex-none">
              <IconBag width={17} height={17} />
              {adding ? 'Adding…' : product.quantity <= 0 ? 'Out of stock' : 'Add to bag'}
            </button>
            <button
              type="button"
              onClick={() => void toggle(product._id)}
              aria-pressed={saved}
              className={`flex h-11 w-11 items-center justify-center rounded-full border transition ${
                saved ? 'border-ink bg-ink text-paper' : 'border-line text-ink-soft hover:border-ink/30 hover:text-ink'
              }`}
              aria-label={saved ? 'Remove from saved items' : 'Save for later'}
            >
              <IconHeart width={18} height={18} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div className="mt-7 grid gap-3 rounded-card border border-line bg-surface p-4 sm:grid-cols-3">
            {[
              { icon: IconTruck, title: 'Free over $75', body: 'Ships in 1–2 days' },
              { icon: IconReturn, title: '30-day returns', body: 'Unused, in the box' },
              { icon: IconShield, title: '2-year cover', body: 'Manufacturer warranty' },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="flex items-start gap-2.5">
                <Icon width={18} height={18} className="mt-0.5 shrink-0 text-accent" />
                <div>
                  <p className="text-[12.5px] font-medium text-ink">{title}</p>
                  <p className="text-[11.5px] text-ink-mute">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div id="reviews" className="mt-16 scroll-mt-28">
        <div className="flex gap-1 border-b border-line">
          {([
            ['description', 'Description'],
            ['specs', 'Specifications'],
            ['reviews', `Reviews (${reviews.length})`],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`relative px-4 py-3 text-[13px] font-medium transition ${
                tab === key ? 'text-ink' : 'text-ink-mute hover:text-ink-soft'
              }`}
            >
              {label}
              {tab === key && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-ink" />}
            </button>
          ))}
        </div>

        <div className="py-8">
          {tab === 'description' && (
            <div className="max-w-2xl space-y-4 text-[14px] leading-relaxed text-ink-soft">
              <p>{product.description}</p>
              <p>
                Part of the {product.category.name} department, filed under {product.subcategory.name}. Made by {product.brand.name}
                {product.specs[0] ? `, and specified as ${product.specs[0].label.toLowerCase()}: ${product.specs[0].value}.` : '.'}
              </p>
            </div>
          )}

          {tab === 'specs' && (
            <dl className="max-w-2xl divide-y divide-line rounded-card border border-line bg-surface">
              {product.specs.map((s) => (
                <div key={s.label} className="flex items-baseline justify-between gap-6 px-5 py-3.5">
                  <dt className="text-[13px] text-ink-mute">{s.label}</dt>
                  <dd className="text-right text-[13px] font-medium text-ink">{s.value}</dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-6 px-5 py-3.5">
                <dt className="text-[13px] text-ink-mute">Added</dt>
                <dd className="text-right text-[13px] font-medium text-ink">{shortDate(product.createdAt)}</dd>
              </div>
            </dl>
          )}

          {tab === 'reviews' && (
            <ReviewSection
              productId={product._id}
              reviews={reviews}
              average={product.ratingsAverage}
              distribution={distribution}
              currentUserId={user?._id}
              onChanged={() => void load()}
            />
          )}
        </div>
      </div>

      {product.related.length > 0 && (
        <section className="mt-10 border-t border-line pt-10">
          <h2 className="mb-7 text-[26px]">You may also like</h2>
          <ProductGrid items={product.related} compact />
        </section>
      )}
    </div>
  );
}
