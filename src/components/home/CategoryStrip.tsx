import { Link } from 'react-router-dom';
import type { Category } from '@/types';

export function CategoryStrip({ categories }: { categories: (Category & { count?: number })[] }) {
  return (
    <section className="wrap mt-16 sm:mt-20">
      <div className="mb-5 flex items-end justify-between gap-6">
        <h2 className="text-[24px] sm:text-[28px]">Shop by category</h2>
        <Link to="/categories" className="shrink-0 text-[13px] font-medium text-ink-soft transition hover:text-ink">
          All categories
        </Link>
      </div>
      <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-4 sm:overflow-visible sm:px-0">
        {categories.map((c) => (
          <Link
            key={c._id}
            to={`/categories/${c.slug}`}
            className="group w-[168px] shrink-0 snap-start overflow-hidden rounded-card border border-line bg-surface transition hover:border-ink/20 sm:w-auto"
          >
            <div className="aspect-[4/3] overflow-hidden bg-photo">
              <img
                src={c.image}
                alt={c.name}
                loading="lazy"
                className="shot h-full w-full object-contain p-4 transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <span className="text-[13px] font-medium text-ink">{c.name}</span>
              <span className="text-[11px] text-ink-mute">{c.count ?? ''}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
