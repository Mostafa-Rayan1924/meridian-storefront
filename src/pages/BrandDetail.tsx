import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { brands as brandsApi } from '@/lib/api';
import type { Brand, Product } from '@/types';
import { ProductGrid } from '@/components/product/ProductCard';
import { ProductSkeletonGrid } from '@/components/ui/Skeleton';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export function BrandDetail() {
  const { slug = '' } = useParams();
  const [brand, setBrand] = useState<(Brand & { products: Product[] }) | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    setBrand(null);
    setMissing(false);
    void brandsApi.getOne(slug).then(setBrand).catch(() => setMissing(true));
  }, [slug]);

  if (missing) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="text-3xl">Brand not found</h1>
        <Link to="/brands" className="btn-primary mt-6">All brands</Link>
      </div>
    );
  }

  return (
    <div className="wrap py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Brands', to: '/brands' }, { label: brand?.name ?? '…' }]} />
      <div className="mt-6 border-b border-line pb-8">
        <h1 className="text-[34px] leading-tight sm:text-[44px]">{brand?.name ?? 'Loading…'}</h1>
        <p className="mt-2 text-[13px] text-ink-soft">
          {brand ? `${brand.products.length} product${brand.products.length === 1 ? '' : 's'} in the catalogue` : '…'}
        </p>
      </div>

      <div className="mt-9">
        {!brand ? <ProductSkeletonGrid count={3} /> : <ProductGrid items={brand.products} />}
      </div>
    </div>
  );
}
