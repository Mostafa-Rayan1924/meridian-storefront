import { Link } from 'react-router-dom';
import type { Brand } from '@/types';

export function BrandRow({ brands }: { brands: (Brand & { count: number })[] }) {
  return (
    <section className="wrap mt-16">
      <div className="rounded-card border border-line bg-surface px-6 py-7 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[22px] sm:text-[24px]">Brands</h2>
          <Link to="/brands" className="text-[13px] font-medium text-ink-soft transition hover:text-ink">
            See all brands
          </Link>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-9 gap-y-4">
          {brands.map((b) => (
            <Link
              key={b._id}
              to={`/brands/${b.slug}`}
              className="font-display text-[20px] leading-none text-ink/60 transition hover:text-ink sm:text-[23px]"
            >
              {b.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
