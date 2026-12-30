import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { brands as brandsApi } from '@/lib/api';
import type { Brand } from '@/types';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Skeleton } from '@/components/ui/Skeleton';
import { initials } from '@/lib/format';

export function Brands() {
  const [list, setList] = useState<(Brand & { count: number })[] | null>(null);

  useEffect(() => {
    void brandsApi.list().then(setList);
  }, []);

  return (
    <div className="wrap py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Brands' }]} />
      <h1 className="mt-5 text-[32px] leading-tight sm:text-[40px]">Brands</h1>
      <p className="mt-2 max-w-lg text-[13.5px] leading-relaxed text-ink-soft">
        Ten labels, from the ones that make the electronics to the ones that make the pots.
      </p>

      <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {!list && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-card" />)}
        {list?.map((b) => (
          <Link
            key={b._id}
            to={`/brands/${b.slug}`}
            className="group flex items-center gap-4 rounded-card border border-line bg-surface p-5 transition hover:border-ink/20 hover:shadow-card"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-paper font-display text-[17px] text-ink">
              {initials(b.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-medium text-ink">{b.name}</p>
              <p className="text-[12px] text-ink-mute">{b.count} product{b.count === 1 ? '' : 's'}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
