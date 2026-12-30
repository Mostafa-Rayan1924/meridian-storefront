import { Link } from 'react-router-dom';
import type { SiteHero } from '@/types';
import { IconArrowRight, IconStar } from '@/components/ui/Icons';

export function Hero({ site }: { site: SiteHero }) {
  return (
    <section className="wrap pt-8 sm:pt-12">
      <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div className="fade-up flex flex-col justify-center py-4 lg:py-10">
          <p className="eyebrow">{site.hero.eyebrow}</p>
          <h1 className="mt-4 max-w-xl text-[40px] leading-[1.03] tracking-[-0.02em] sm:text-[56px] lg:text-[64px]">
            {site.hero.title}
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">{site.hero.subtitle}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to={site.hero.ctaHref} className="btn-primary group">
              {site.hero.ctaLabel}
              <IconArrowRight width={16} height={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link to="/categories" className="btn-ghost">Browse categories</Link>
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-[12px] text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <IconStar width={14} height={14} className="text-star" />
              4.6 average across 900+ reviews
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> 15 products, 5 categories
            </span>
          </div>
        </div>

        <div className="fade-in relative overflow-hidden rounded-[26px] bg-[#EFE7DA]">
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_75%_15%,rgba(255,255,255,.9),transparent_60%)]" aria-hidden />
          <img
            src={site.hero.image}
            alt="AirPods Max in silver"
            className="shot relative z-10 mx-auto h-full max-h-[460px] w-full object-contain p-8 sm:p-12"
          />
          <div className="absolute left-5 top-5 z-20 rounded-full bg-surface/90 px-3 py-1.5 text-[11px] font-medium text-ink backdrop-blur">
            {site.hero.badge}
          </div>
          <div className="absolute bottom-5 left-5 z-20 flex items-center gap-2.5 rounded-full bg-ink px-4 py-2 text-[12px] text-paper">
            <span className="h-1.5 w-1.5 rounded-full bg-[#7BD88F]" /> In stock — ships tomorrow
          </div>
          <Link
            to="/products/airpods-max-silver"
            className="absolute bottom-5 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink shadow-lift transition hover:scale-105"
            aria-label="View AirPods Max"
          >
            <IconArrowRight width={18} height={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
