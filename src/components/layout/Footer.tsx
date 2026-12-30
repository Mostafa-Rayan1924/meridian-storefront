import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLookups } from '@/context/LookupContext';
import { useToast } from '@/context/ToastContext';
import { IconArrowRight } from '@/components/ui/Icons';

export function Footer() {
  const { categories } = useLookups();
  const { push } = useToast();
  const [email, setEmail] = useState('');

  return (
    <footer className="mt-24 border-t border-line bg-[#F2EDE4]">
      <div className="wrap grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link to="/" className="flex items-baseline gap-1.5">
            <span className="font-display text-[28px] leading-none text-ink">Meridian</span>
            <span className="mb-1 h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
          </Link>
          <p className="mt-3 max-w-xs text-[13px] leading-relaxed text-ink-soft">
            A small catalogue of everyday things, chosen for how they hold up rather than how they photograph.
          </p>
          <form
            className="mt-6 flex max-w-sm items-center gap-2 rounded-full border border-line bg-surface p-1 pl-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.trim()) return;
              push('You are on the list (demo only)');
              setEmail('');
            }}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email for new arrivals"
              aria-label="Email address"
              className="w-full bg-transparent text-[13px] placeholder:text-ink-mute focus:outline-none"
            />
            <button type="submit" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-paper" aria-label="Subscribe">
              <IconArrowRight width={15} height={15} />
            </button>
          </form>
        </div>

        <div>
          <p className="eyebrow mb-3">Shop</p>
          <ul className="space-y-2 text-[13px] text-ink-soft">
            <li><Link to="/products" className="transition hover:text-ink">All products</Link></li>
            <li><Link to="/products?sort=rating" className="transition hover:text-ink">Top rated</Link></li>
            <li><Link to="/products?offer=1" className="transition hover:text-ink">On offer</Link></li>
            <li><Link to="/brands" className="transition hover:text-ink">Brands</Link></li>
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-3">Categories</p>
          <ul className="space-y-2 text-[13px] text-ink-soft">
            {categories.slice(0, 5).map((c) => (
              <li key={c._id}>
                <Link to={`/categories/${c.slug}`} className="transition hover:text-ink">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow mb-3">Account</p>
          <ul className="space-y-2 text-[13px] text-ink-soft">
            <li><Link to="/account" className="transition hover:text-ink">My account</Link></li>
            <li><Link to="/account/orders" className="transition hover:text-ink">Orders</Link></li>
            <li><Link to="/wishlist" className="transition hover:text-ink">Saved items</Link></li>
            <li><Link to="/login" className="transition hover:text-ink">Sign in</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="wrap flex flex-col gap-2 py-5 text-[11px] text-ink-mute sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Meridian. A demo storefront — every product, price and review is mock data.</p>
          <p>Built against the E-Shop API collection</p>
        </div>
      </div>
    </footer>
  );
}
