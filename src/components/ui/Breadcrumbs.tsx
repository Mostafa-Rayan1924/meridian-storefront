import { Link } from 'react-router-dom';
import { IconChevronRight } from './Icons';

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-ink-mute">
      {items.map((item, i) => (
        <span key={`${item.label}-${i}`} className="inline-flex items-center gap-1.5">
          {item.to ? (
            <Link to={item.to} className="transition hover:text-ink">{item.label}</Link>
          ) : (
            <span className="text-ink-soft">{item.label}</span>
          )}
          {i < items.length - 1 && <IconChevronRight width={12} height={12} />}
        </span>
      ))}
    </nav>
  );
}
