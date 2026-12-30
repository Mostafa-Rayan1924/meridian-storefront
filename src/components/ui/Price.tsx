import { money } from '@/lib/format';

export function Price({ value, compareAt, size = 'md' }: { value: number; compareAt?: number; size?: 'sm' | 'md' | 'lg' }) {
  const cls = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-[13px]' : 'text-[15px]';
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className={`${cls} font-semibold tracking-tight text-ink`}>{money(value)}</span>
      {compareAt != null && compareAt > value && (
        <span className={`${size === 'lg' ? 'text-base' : 'text-[13px]'} text-ink-mute line-through`}>{money(compareAt)}</span>
      )}
    </span>
  );
}
