import { useEffect, useState } from 'react';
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

      <section className="wrap mt-16">
        <SectionHead title="Popular right now" action={{ label: 'All products', to: '/products' }} />
        <ProductGrid items={popular} compact />
      </section>

      <OffersBand offers={offers} />

      <section className="wrap mt-16">
        <SectionHead title="New this month" action={{ label: 'See what is new', to: '/products?sort=newest' }} />
        <ProductGrid items={fresh} compact />
      </section>

      <ValueProps />
      <BrandRow brands={brandList} />
    </>
  );
}
