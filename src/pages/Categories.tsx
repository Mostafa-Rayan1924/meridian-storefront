import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categories as categoriesApi } from '@/lib/api';
import type { Category, Subcategory } from '@/types';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Skeleton } from '@/components/ui/Skeleton';
import { IconArrowRight } from '@/components/ui/Icons';

type Cat = Category & { count: number; subcategories: Subcategory[] };

export function Categories() {
  const [list, setList] = useState<Cat[] | null>(null);

  useEffect(() => {
    void categoriesApi.list().then(setList);
  }, []);

  return (
    <div className="wrap py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Categories' }]} />
      <h1 className="mt-5 text-[32px] leading-tight sm:text-[40px]">Departments</h1>
      <p className="mt-2 max-w-lg text-[13.5px] leading-relaxed text-ink-soft">
        Five departments, each with its own subcategories. Pick a department to narrow the catalogue.
      </p>

      <div className="mt-9 space-y-4">
        {!list && [0, 1, 2].map((i) => <Skeleton key={i} className="h-40 w-full rounded-card" />)}
        {list?.map((c) => (
          <div key={c._id} className="group grid items-center gap-5 rounded-card border border-line bg-surface p-4 transition hover:border-ink/20 sm:grid-cols-[180px_1fr_auto] sm:p-5">
            <Link to={`/categories/${c.slug}`} className="h-36 overflow-hidden rounded-xl bg-[#F1ECE3] sm:h-32">
              <img src={c.image} alt={c.name} className="shot h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h2 className="text-[22px] leading-none">{c.name}</h2>
                <span className="rounded-full bg-paper px-2 py-0.5 text-[11px] text-ink-mute">{c.count} items</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {c.subcategories.map((s) => (
                  <Link
                    key={s._id}
                    to={`/categories/${c.slug}?sub=${s.slug}`}
                    className="rounded-full border border-line px-2.5 py-1 text-[11.5px] text-ink-soft transition hover:border-ink/30 hover:text-ink"
                  >
                    {s.name}
                  </Link>
                ))}
              </div>
            </div>
            <Link to={`/categories/${c.slug}`} className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft transition hover:text-ink">
              Shop {c.name.split(' ')[0]} <IconArrowRight width={14} height={14} />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
