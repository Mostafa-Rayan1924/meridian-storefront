import { IconChevronLeft, IconChevronRight } from './Icons';

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1);
  return (
    <nav className="mt-12 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-ink/30 disabled:opacity-40"
        aria-label="Previous page"
      >
        <IconChevronLeft width={16} height={16} />
      </button>
      {nums.map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          aria-current={n === page ? 'page' : undefined}
          className={`h-9 min-w-9 rounded-full px-2 text-sm font-medium transition ${
            n === page ? 'bg-ink text-paper' : 'border border-line bg-surface text-ink-soft hover:border-ink/30'
          }`}
        >
          {n}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === pages}
        className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-ink/30 disabled:opacity-40"
        aria-label="Next page"
      >
        <IconChevronRight width={16} height={16} />
      </button>
    </nav>
  );
}
