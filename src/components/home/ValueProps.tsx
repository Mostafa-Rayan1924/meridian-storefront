import { IconReturn, IconShield, IconTruck } from '@/components/ui/Icons';

const items = [
  { icon: IconTruck, title: 'Free over $75', body: 'Dispatched the next working day.' },
  { icon: IconReturn, title: '30-day returns', body: 'Unused and in its box.' },
  { icon: IconShield, title: 'Two-year cover', body: 'On every electrical item.' },
];

export function ValueProps() {
  return (
    <section className="wrap mt-16">
      <div className="grid gap-6 rounded-card border border-line bg-surface px-6 py-7 sm:grid-cols-3 sm:px-8">
        {items.map(({ icon: Icon, title, body }) => (
          <div key={title} className="flex items-start gap-3">
            <Icon width={20} height={20} className="mt-0.5 shrink-0 text-accent" />
            <div>
              <h3 className="text-[14px] font-medium text-ink">{title}</h3>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-ink-soft">{body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
