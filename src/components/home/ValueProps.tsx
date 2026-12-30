import { IconLeaf, IconReturn, IconShield, IconTruck } from '@/components/ui/Icons';

const items = [
  { icon: IconTruck, title: 'Free over $75', body: 'Dispatched next working day from Cairo and Berlin.' },
  { icon: IconReturn, title: '30-day returns', body: 'Unused and in its box, no questions asked.' },
  { icon: IconShield, title: 'Two-year cover', body: 'Manufacturer warranty on every electrical item.' },
  { icon: IconLeaf, title: 'Less packaging', body: 'Recycled board only, sized to the product.' },
];

export function ValueProps() {
  return (
    <section className="wrap mt-20">
      <div className="grid gap-px overflow-hidden rounded-card border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, body }) => (
          <div key={title} className="bg-surface px-6 py-7">
            <Icon width={22} height={22} className="text-accent" />
            <h3 className="mt-4 text-[15px] font-medium text-ink">{title}</h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-soft">{body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
