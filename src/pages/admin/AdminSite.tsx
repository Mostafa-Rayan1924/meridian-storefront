import { useEffect, useState } from 'react';
import { admin, site as siteApi } from '@/lib/api';
import type { SiteHero } from '@/types';
import { useToast } from '@/context/ToastContext';
import { PageHead, Panel, SmallBtn, Field } from '@/components/admin/kit';

export function AdminSite() {
  const { push } = useToast();
  const [site, setSite] = useState<SiteHero | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void siteApi.hero().then(setSite);
  }, []);

  if (!site) return <p className="text-[13px] text-ink-mute">Loading…</p>;

  const set = (patch: Partial<SiteHero['hero']>) => setSite({ ...site, hero: { ...site.hero, ...patch } });

  const save = async () => {
    setBusy(true);
    try {
      await admin.updateHero(site.hero);
      push('Homepage hero updated');
    } catch (e) {
      push(e instanceof Error ? e.message : 'Could not save', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHead title="Site" subtitle="The hero the homepage renders from GET /api/site/hero." action={<SmallBtn tone="ink" disabled={busy} onClick={() => void save()}>{busy ? 'Saving…' : 'Save changes'}</SmallBtn>} />

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <Panel title="Hero copy">
          <div className="space-y-3">
            <Field label="Eyebrow"><input value={site.hero.eyebrow} onChange={(e) => set({ eyebrow: e.target.value })} className="field" /></Field>
            <Field label="Headline"><textarea value={site.hero.title} onChange={(e) => set({ title: e.target.value })} rows={2} className="field resize-none" /></Field>
            <Field label="Subtitle"><textarea value={site.hero.subtitle} onChange={(e) => set({ subtitle: e.target.value })} rows={3} className="field resize-none" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Button label"><input value={site.hero.ctaLabel} onChange={(e) => set({ ctaLabel: e.target.value })} className="field" /></Field>
              <Field label="Button link"><input value={site.hero.ctaHref} onChange={(e) => set({ ctaHref: e.target.value })} className="field" /></Field>
            </div>
            <Field label="Floating badge"><input value={site.hero.badge} onChange={(e) => set({ badge: e.target.value })} className="field" /></Field>
          </div>
        </Panel>

        <Panel title="Preview">
          <div className="overflow-hidden rounded-xl bg-photo-deep">
            <img src={site.hero.image} alt="" className="shot h-36 w-full object-contain p-4" />
          </div>
          <p className="mt-3 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-ink-mute">{site.hero.eyebrow}</p>
          <p className="mt-1 font-display text-[19px] leading-tight">{site.hero.title}</p>
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-soft">{site.hero.subtitle}</p>
          <span className="mt-3 inline-block rounded-full bg-ink px-3 py-1.5 text-[11px] text-paper">{site.hero.ctaLabel}</span>
        </Panel>
      </div>
    </div>
  );
}
