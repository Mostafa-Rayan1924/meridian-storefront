import { Link } from 'react-router-dom';
import type { SiteHero } from '@/types';
import { IconArrowRight, IconStar } from '@/components/ui/Icons';

export function Hero({ site }: { site: SiteHero }) {
  return (
    <section className="wrap pt-8 sm:pt-12">
      <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
        <div className="fade-up">
          <p className="eyebrow">{site.hero.eyebrow}</p>
          <h1 className="mt-4 max-w-xl text-[38px] leading-[1.04] tracking-[-0.02em] sm:text-[52px] lg:text-[58px]">
            {site.hero.title}
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink-soft">{site.hero.subtitle}</p>
          <Link to={site.hero.ctaHref} className="btn-primary group mt-7">
            {site.hero.ctaLabel}
            <IconArrowRight width={16} height={16} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <p className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-ink-soft">
            <IconStar width={13} height={13} className="text-star" />
            4.6 from 900+ reviews
            <span className="mx-1 h-1 w-1 rounded-full bg-line" aria-hidden />
            15 products, 5 categories
          </p>
        </div>

        <div className="fade-in relative overflow-hidden rounded-card bg-photo-deep">
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_75%_15%,rgba(255,255,255,.85),transparent_60%)]" aria-hidden />
          <img
            src={site.hero.image}
            alt="AirPods Max in silver"
            className="shot relative z-10 mx-auto h-full max-h-[420px] w-full object-contain p-8 sm:p-12"
          />
          <span className="absolute left-5 top-5 z-20 rounded-full bg-surface/90 px-3 py-1.5 text-[11px] font-medium text-ink backdrop-blur">
            {site.hero.badge}
          </span>
        </div>
      </div>
    </section>
  );
}
