import type { ProductListResult, ProductQuery } from '@/types';
import { money } from '@/lib/format';
import { IconClose } from '@/components/ui/Icons';

interface Props {
  facets: ProductListResult['facets'];
  query: ProductQuery;
  onChange: (patch: Partial<ProductQuery>) => void;
  onReset: () => void;
  onClose?: () => void;
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line py-5 first:pt-0 last:border-0 last:pb-0">
      <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-ink-mute">{title}</p>
      {children}
    </div>
  );
}

export function FilterPanel({ facets, query, onChange, onReset, onClose }: Props) {
  const active = Boolean(query.category || query.subcategory || query.brand?.length || query.priceGte != null || query.priceLte != null || query.onOffer || query.keyword);

  return (
    <div>
      <div className="flex items-center justify-between pb-4 lg:pb-2">
        <h2 className="text-[15px] font-medium text-ink">Filters</h2>
        <div className="flex items-center gap-2">
          {active && (
            <button type="button" onClick={onReset} className="text-[12px] text-ink-mute underline-offset-4 transition hover:text-ink hover:underline">
              Clear all
            </button>
          )}
          {onClose && (
            <button type="button" onClick={onClose} className="rounded-full p-1.5 text-ink-soft lg:hidden" aria-label="Close filters">
              <IconClose width={18} height={18} />
            </button>
          )}
        </div>
      </div>

      <Group title="Category">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onChange({ category: undefined, subcategory: undefined })}
            className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[13px] transition hover:bg-paper ${
              !query.category ? 'font-medium text-ink' : 'text-ink-soft'
            }`}
          >
            All categories
          </button>
          {facets.categories.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => onChange({ category: query.category === c.value ? undefined : c.value, subcategory: undefined })}
              className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-[13px] transition hover:bg-paper ${
                query.category === c.value ? 'bg-paper font-medium text-ink' : 'text-ink-soft'
              }`}
            >
              <span>{c.label}</span>
              <span className="text-[11px] text-ink-mute">{c.count}</span>
            </button>
          ))}
        </div>
      </Group>

      <Group title="Price">
        <div className="flex items-center gap-2">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={String(facets.price.min)}
            value={query.priceGte ?? ''}
            onChange={(e) => onChange({ priceGte: e.target.value === '' ? undefined : Number(e.target.value) })}
            className="field px-2.5 py-2 text-[13px]"
            aria-label="Minimum price"
          />
          <span className="text-ink-mute">–</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={String(facets.price.max)}
            value={query.priceLte ?? ''}
            onChange={(e) => onChange({ priceLte: e.target.value === '' ? undefined : Number(e.target.value) })}
            className="field px-2.5 py-2 text-[13px]"
            aria-label="Maximum price"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            [0, 50],
            [50, 100],
            [100, 250],
            [250, 2000],
          ].map(([lo, hi]) => {
            const on = query.priceGte === lo && query.priceLte === hi;
            return (
              <button
                key={`${lo}-${hi}`}
                type="button"
                onClick={() => onChange(on ? { priceGte: undefined, priceLte: undefined } : { priceGte: lo, priceLte: hi })}
                className={`rounded-full border px-2.5 py-1 text-[11.5px] transition ${
                  on ? 'border-ink bg-ink text-paper' : 'border-line text-ink-soft hover:border-ink/30'
                }`}
              >
                {lo === 0 ? `Under ${money(hi)}` : `${money(lo)}–${money(hi)}`}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Brand">
        <div className="space-y-1.5">
          {facets.brands.map((b) => {
            const on = query.brand?.includes(b.value) ?? false;
            return (
              <label key={b.value} className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-[13px] text-ink-soft transition hover:bg-paper">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => {
                    const next = on ? (query.brand ?? []).filter((x) => x !== b.value) : [...(query.brand ?? []), b.value];
                    onChange({ brand: next.length ? next : undefined });
                  }}
                  className="h-3.5 w-3.5 rounded border-line text-ink accent-[#171A1F]"
                />
                <span className="flex-1">{b.label}</span>
                <span className="text-[11px] text-ink-mute">{b.count}</span>
              </label>
            );
          })}
        </div>
      </Group>

      <Group title="Offers">
        <label className="flex cursor-pointer items-center justify-between gap-3 text-[13px] text-ink-soft">
          <span>Reduced items only</span>
          <input
            type="checkbox"
            checked={!!query.onOffer}
            onChange={(e) => onChange({ onOffer: e.target.checked || undefined })}
            className="peer sr-only"
          />
          <span className="relative h-5 w-9 rounded-full bg-line transition peer-checked:bg-accent after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-4" />
        </label>
      </Group>
    </div>
  );
}
