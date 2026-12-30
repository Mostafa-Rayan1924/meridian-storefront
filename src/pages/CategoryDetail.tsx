import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { categories as categoriesApi, products as productsApi } from '@/lib/api';
import type { Category, ProductListResult, Subcategory } from '@/types';
import { ProductGrid } from '@/components/product/ProductCard';
import { ProductSkeletonGrid } from '@/components/ui/Skeleton';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';

type Detail = Category & { subcategories: (Subcategory & { count: number })[] };

export function CategoryDetail() {
  const { slug = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const [category, setCategory] = useState<Detail | null>(null);
  const [result, setResult] = useState<ProductListResult | null>(null);
  const [missing, setMissing] = useState(false);
  const sub = params.get('sub') ?? undefined;
  const page = Number(params.get('page') ?? 1);

  useEffect(() => {
    setCategory(null);
    setMissing(false);
    void categoriesApi.getOne(slug).then(setCategory).catch(() => setMissing(true));
  }, [slug]);

  useEffect(() => {
    if (!category) return;
    void productsApi
      .list({ category: slug, subcategory: sub, page, limit: 9, sort: 'popular' })
      .then(setResult);
  }, [category, slug, sub, page]);

  if (missing) {
    return (
      <div className="wrap py-24 text-center">
        <h1 className="text-3xl">Category not found</h1>
        <Link to="/categories" className="btn-primary mt-6">All categories</Link>
      </div>
    );
  }

  const setSub = (value?: string) => {
    const p = new URLSearchParams();
    if (value) p.set('sub', value);
    setParams(p, { replace: true });
  };

  return (
    <div className="wrap py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Categories', to: '/categories' }, { label: category?.name ?? '…' }]} />

      <div className="mt-6 grid items-center gap-6 rounded-card border border-line bg-surface p-5 sm:grid-cols-[220px_1fr] sm:p-7">
        <div className="h-40 overflow-hidden rounded-xl bg-[#F1ECE3]">
          {category && <img src={category.image} alt={category.name} className="shot h-full w-full object-contain p-5" />}
        </div>
        <div>
          <h1 className="text-[30px] leading-tight sm:text-[38px]">{category?.name ?? 'Loading…'}</h1>
          <p className="mt-2 text-[13px] text-ink-soft">
            {result ? `${result.pagination.total} items` : '…'}
            {sub ? ` in ${category?.subcategories.find((s) => s.slug === sub)?.name}` : ' across all subcategories'}
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSub(undefined)}
              className={`rounded-full border px-3 py-1.5 text-[12px] transition ${!sub ? 'border-ink bg-ink text-paper' : 'border-line text-ink-soft hover:border-ink/30'}`}
            >
              All
            </button>
            {category?.subcategories.map((s) => (
              <button
                key={s._id}
                type="button"
                onClick={() => setSub(s.slug)}
                className={`rounded-full border px-3 py-1.5 text-[12px] transition ${
                  sub === s.slug ? 'border-ink bg-ink text-paper' : 'border-line text-ink-soft hover:border-ink/30'
                }`}
              >
                {s.name} <span className="text-[10.5px] opacity-60">{s.count}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10">
        {!result ? (
          <ProductSkeletonGrid count={6} />
        ) : result.data.length === 0 ? (
          <EmptyState title="Nothing in this subcategory yet" body="Try another subcategory or browse the full department." />
        ) : (
          <>
            <ProductGrid items={result.data} />
            <Pagination
              page={result.pagination.page}
              pages={result.pagination.pages}
              onChange={(p) => {
                const next = new URLSearchParams(params);
                if (p > 1) next.set('page', String(p));
                else next.delete('page');
                setParams(next, { replace: true });
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
