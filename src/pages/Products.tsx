import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { products as productsApi } from '@/lib/api';
import type { ProductListResult, ProductQuery, SortKey } from '@/types';
import { FilterPanel } from '@/components/catalog/FilterPanel';
import { ProductGrid } from '@/components/product/ProductCard';
import { ProductSkeletonGrid } from '@/components/ui/Skeleton';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState } from '@/components/ui/EmptyState';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { IconClose, IconFilter, IconSearch } from '@/components/ui/Icons';

const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'popular', label: 'Best selling' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

export function Products() {
  const [params, setParams] = useSearchParams();
  const [result, setResult] = useState<ProductListResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [term, setTerm] = useState(params.get('q') ?? '');
  const debounce = useRef<number | undefined>(undefined);

  const query = useMemo<ProductQuery>(
    () => ({
      keyword: params.get('q') ?? undefined,
      category: params.get('category') ?? undefined,
      subcategory: params.get('subcategory') ?? undefined,
      brand: params.get('brand')?.split(',').filter(Boolean),
      priceGte: params.get('min') ? Number(params.get('min')) : undefined,
      priceLte: params.get('max') ? Number(params.get('max')) : undefined,
      onOffer: params.get('offer') === '1' ? true : undefined,
      sort: (params.get('sort') as SortKey) ?? 'newest',
      page: params.get('page') ? Number(params.get('page')) : 1,
      limit: 9,
    }),
    [params],
  );

  const key = params.toString();

  useEffect(() => {
    let alive = true;
    setLoading(true);
    void productsApi.list(query).then((r) => {
      if (!alive) return;
      setResult(r);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setTerm(params.get('q') ?? '');
  }, [params]);

  const patch = useCallback(
    (next: Partial<ProductQuery>) => {
      const p = new URLSearchParams(params);
      const setOrDelete = (k: string, v: string | number | undefined) => {
        if (v === undefined || v === '' || v === null) p.delete(k);
        else p.set(k, String(v));
      };
      if ('keyword' in next) setOrDelete('q', next.keyword);
      if ('category' in next) setOrDelete('category', next.category);
      if ('subcategory' in next) setOrDelete('subcategory', next.subcategory);
      if ('brand' in next) setOrDelete('brand', next.brand?.length ? next.brand.join(',') : undefined);
      if ('priceGte' in next) setOrDelete('min', next.priceGte);
      if ('priceLte' in next) setOrDelete('max', next.priceLte);
      if ('onOffer' in next) setOrDelete('offer', next.onOffer ? '1' : undefined);
      if ('sort' in next) setOrDelete('sort', next.sort);
      if ('page' in next) setOrDelete('page', next.page && next.page > 1 ? next.page : undefined);
      setParams(p, { replace: true });
    },
    [params, setParams],
  );

  const onTermChange = (value: string) => {
    setTerm(value);
    window.clearTimeout(debounce.current);
    debounce.current = window.setTimeout(() => patch({ keyword: value.trim() || undefined, page: 1 }), 320);
  };

  const reset = () => setParams(new URLSearchParams(), { replace: true });

  const chips: { label: string; clear: () => void }[] = [];
  if (query.keyword) chips.push({ label: `“${query.keyword}”`, clear: () => patch({ keyword: undefined, page: 1 }) });
  const catLabel = result?.facets.categories.find((c) => c.value === query.category)?.label;
  if (query.category) chips.push({ label: catLabel ?? query.category, clear: () => patch({ category: undefined, subcategory: undefined, page: 1 }) });
  if (query.brand?.length) chips.push({ label: `${query.brand.length} brand${query.brand.length > 1 ? 's' : ''}`, clear: () => patch({ brand: undefined, page: 1 }) });
  if (query.priceGte != null || query.priceLte != null) chips.push({ label: 'Price range', clear: () => patch({ priceGte: undefined, priceLte: undefined, page: 1 }) });
  if (query.onOffer) chips.push({ label: 'On offer', clear: () => patch({ onOffer: undefined, page: 1 }) });

  return (
    <div className="wrap py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shop all' }]} />

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] leading-tight sm:text-[40px]">{query.keyword ? 'Search results' : 'All products'}</h1>
          <p className="mt-1.5 text-[13px] text-ink-soft">
            {loading ? 'Loading…' : `${result?.pagination.total ?? 0} items${query.keyword ? ` for “${query.keyword}”` : ''}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setDrawer(true)} className="btn-ghost gap-2 px-4 py-2.5 text-[13px] lg:hidden">
            <IconFilter width={16} height={16} /> Filters
          </button>
          <label className="relative">
            <span className="sr-only">Sort products</span>
            <select
              value={query.sort}
              onChange={(e) => patch({ sort: e.target.value as SortKey, page: 1 })}
              className="field w-[190px] appearance-none py-2.5 pr-9 text-[13px]"
            >
              {sortOptions.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-mute">▾</span>
          </label>
        </div>
      </div>

      <div className="mt-6 flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 sm:max-w-md">
        <IconSearch width={16} height={16} className="text-ink-mute" />
        <input
          value={term}
          onChange={(e) => onTermChange(e.target.value)}
          placeholder="Search by name, description or brand"
          aria-label="Search products"
          className="w-full bg-transparent text-[13px] placeholder:text-ink-mute focus:outline-none"
        />
        {term && (
          <button type="button" onClick={() => { setTerm(''); patch({ keyword: undefined, page: 1 }); }} aria-label="Clear search" className="text-ink-mute hover:text-ink">
            <IconClose width={15} height={15} />
          </button>
        )}
      </div>

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button
              key={c.label}
              type="button"
              onClick={c.clear}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink/[0.06] px-3 py-1.5 text-[12px] text-ink-soft transition hover:bg-ink/10"
            >
              {c.label}
              <IconClose width={12} height={12} />
            </button>
          ))}
          <button type="button" onClick={reset} className="text-[12px] text-ink-mute underline-offset-4 hover:underline">Clear all</button>
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[236px_1fr]">
        <aside className="hidden lg:block">
          {result && <FilterPanel facets={result.facets} query={query} onChange={patch} onReset={reset} />}
        </aside>

        <div>
          {loading && !result ? (
            <ProductSkeletonGrid count={6} />
          ) : result && result.data.length === 0 ? (
            <EmptyState
              title="Nothing matches those filters"
              body="Try a wider price range, or clear the filters and start again."
              action={{ label: 'Clear filters', to: '/products' }}
            />
          ) : (
            <>
              <ProductGrid items={result?.data ?? []} />
              <Pagination page={result?.pagination.page ?? 1} pages={result?.pagination.pages ?? 1} onChange={(p) => patch({ page: p })} />
            </>
          )}
        </div>
      </div>

      {drawer && result && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={() => setDrawer(false)} role="presentation" />
          <div className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-paper">
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <FilterPanel facets={result.facets} query={query} onChange={patch} onReset={reset} onClose={() => setDrawer(false)} />
            </div>
            <div className="border-t border-line p-4">
              <button type="button" onClick={() => setDrawer(false)} className="btn-primary w-full">
                Show {result.pagination.total} items
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
