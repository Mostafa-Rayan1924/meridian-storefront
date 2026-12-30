import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { brands as brandsApi, categories as categoriesApi, products as productsApi, site as siteApi } from '@/lib/api';
import type { Brand, Category, Product, SiteHero } from '@/types';
import { Hero } from '@/components/home/Hero';
import { CategoryStrip } from '@/components/home/CategoryStrip';
import { OffersBand } from '@/components/home/OffersBand';
import { ValueProps } from '@/components/home/ValueProps';
import { BrandRow } from '@/components/home/BrandRow';
import { ProductGrid } from '@/components/product/ProductCard';
import { SectionHead } from '@/components/ui/SectionHead';
import { ProductSkeletonGrid } from '@/components/ui/Skeleton';

export function Home() {
  const [site, setSite] = useState<SiteHero | null>(null);
  const [cats, setCats] = useState<(Category & { count: number })[]>([]);
  const [popular, setPopular] = useState<Product[]>([]);
  const [fresh, setFresh] = useState<Product[]>([]);
  const [offers, setOffers] = useState<Product[]>([]);
  const [brandList, setBrandList] = useState<(Brand & { count: number })[]>([]);

  useEffect(() => {
    void (async () => {
      const [s, c, p, n, o, b] = await Promise.all([
        siteApi.hero(),
        categoriesApi.list(),
        productsApi.list({ sort: 'popular', limit: 4 }),
        productsApi.list({ sort: 'newest', limit: 4 }),
        productsApi.onOffer(3),
        brandsApi.list(),
      ]);
      setSite(s);
      setCats(c);
      setPopular(p.data);
      setFresh(n.data);
      setOffers(o);
      setBrandList(b);
    })();
  }, []);

  if (!site) {
    return (
      <div className="wrap py-16">
        <ProductSkeletonGrid count={4} />
      </div>
    );
  }

  return (
    <>
      <Hero site={site} />
      <CategoryStrip categories={cats} />

      <section className="wrap mt-20">
        <SectionHead eyebrow="Most wanted" title="What people keep reordering" action={{ label: 'Shop all products', to: '/products' }} />
        <ProductGrid items={popular} compact />
      </section>

      <OffersBand offers={offers} />

      <section className="wrap mt-20">
        <SectionHead eyebrow="Just landed" title="New in this month" action={{ label: 'See what is new', to: '/products?sort=newest' }} />
        <ProductGrid items={fresh} compact />
      </section>

      <ValueProps />
      <BrandRow brands={brandList} />

      <section className="wrap mt-20">
        <div className="grid items-center gap-8 rounded-card border border-line bg-surface px-7 py-10 sm:px-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="eyebrow mb-3">About the catalogue</p>
            <h2 className="max-w-lg text-[30px] leading-tight sm:text-[38px]">We would rather stock fifteen things that last than fifteen hundred that do not.</h2>
            <p className="mt-4 max-w-md text-[14px] leading-relaxed text-ink-soft">
              Every item here is chosen for a job it does well. The specs are on the page, the reviews are unfiltered, and the price you see is the price at the till.
            </p>
            <Link to="/products" className="btn-accent mt-7">Browse everything</Link>
          </div>
          <dl className="grid grid-cols-2 gap-6 border-line lg:border-l lg:pl-10">
            {[
              ['15', 'products'],
              ['5', 'categories'],
              ['10', 'brands'],
              ['900+', 'reviews'],
            ].map(([n, label]) => (
              <div key={label}>
                <dt className="font-display text-[34px] leading-none text-ink">{n}</dt>
                <dd className="mt-1 text-[12px] uppercase tracking-[0.14em] text-ink-mute">{label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
