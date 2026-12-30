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
    <section className="wrap mt-16">
      <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="relative flex flex-col justify-center overflow-hidden rounded-card bg-inverse px-7 py-8 text-inverse-ink sm:px-9">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/20 blur-3xl" aria-hidden />
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-inverse-ink/60">This week</p>
          <h2 className="mt-3 max-w-[14ch] text-[28px] leading-[1.1] sm:text-[32px]">Up to 25% off the quiet bestsellers.</h2>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void copy()}
              className="group inline-flex items-center gap-2 rounded-full border border-dashed border-inverse-ink/35 px-4 py-2 text-[12.5px] font-medium tracking-[0.14em] transition hover:border-inverse-ink/70"
            >
              SAVE10
              <span className="text-[10px] font-normal tracking-normal text-inverse-ink/50 group-hover:text-inverse-ink/80">copy</span>
            </button>
            <Link to="/products?offer=1" className="inline-flex items-center gap-1.5 text-[13px] text-inverse-ink/80 transition hover:text-inverse-ink">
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
