import { Link } from 'react-router-dom';
import type { Product } from '@/types';
import { useToast } from '@/context/ToastContext';
import { ProductCard } from '@/components/product/ProductCard';
import { IconArrowRight } from '@/components/ui/Icons';

export function OffersBand({ offers }: { offers: Product[] }) {
  const { push } = useToast();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText('SAVE10');
      push('Code SAVE10 copied');
    } catch {
      push('Code is SAVE10', 'info');
    }
  };

  return (
    <section className="wrap mt-20">
      <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="relative overflow-hidden rounded-card bg-ink px-7 py-9 text-paper sm:px-9">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/25 blur-3xl" aria-hidden />
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-paper/60">This week</p>
          <h2 className="mt-3 max-w-[13ch] text-[30px] leading-[1.1] text-paper sm:text-[36px]">Up to 25% off the quiet bestsellers.</h2>
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-paper/70">
            A short list, refreshed every Monday. The rest of the catalogue stays at its normal price.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void copy()}
              className="group inline-flex items-center gap-2 rounded-full border border-dashed border-paper/40 px-4 py-2 text-[13px] font-medium tracking-[0.14em] text-paper transition hover:border-paper/80"
            >
              SAVE10
              <span className="text-[10px] font-normal tracking-normal text-paper/50 group-hover:text-paper/80">tap to copy</span>
            </button>
            <Link to="/products?offer=1" className="inline-flex items-center gap-1.5 text-[13px] text-paper/80 transition hover:text-paper">
              Shop offers <IconArrowRight width={15} height={15} />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {offers.slice(0, 3).map((p) => (
            <ProductCard key={p._id} product={p} compact />
          ))}
        </div>
      </div>
    </section>
  );
}
