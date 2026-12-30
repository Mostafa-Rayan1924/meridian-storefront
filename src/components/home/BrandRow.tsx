import { Link } from 'react-router-dom';
import type { Brand } from '@/types';

export function BrandRow({ brands }: { brands: (Brand & { count: number })[] }) {
  return (
    <section className="wrap mt-20">
      <div className="rounded-card border border-line bg-surface px-6 py-8 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow mb-1.5">Brands we carry</p>
            <h2 className="text-[24px]">Ten labels, no duplicates</h2>
          </div>
          <Link to="/brands" className="text-[13px] font-medium text-ink-soft transition hover:text-ink">See all brands</Link>
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-x-10 gap-y-5">
          {brands.map((b) => (
            <Link
              key={b._id}
              to={`/brands/${b.slug}`}
              className="font-display text-[22px] leading-none text-ink/40 transition hover:text-ink sm:text-[26px]"
            >
              {b.name}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
