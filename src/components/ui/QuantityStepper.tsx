import { IconMinus, IconPlus } from './Icons';

export function QuantityStepper({
  value, onChange, min = 1, max = 99, compact = false,
}: { value: number; onChange: (n: number) => void; min?: number; max?: number; compact?: boolean }) {
  const btn = `flex items-center justify-center text-ink-soft transition hover:text-ink disabled:opacity-30 ${compact ? 'h-8 w-8' : 'h-10 w-10'}`;
  return (
    <div className={`inline-flex items-center rounded-full border border-line bg-surface ${compact ? '' : 'h-11'}`}>
      <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Decrease quantity">
        <IconMinus width={15} height={15} />
      </button>
      <span className={`min-w-7 text-center text-sm font-medium tabular-nums ${compact ? 'text-[13px]' : ''}`}>{value}</span>
      <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Increase quantity">
        <IconPlus width={15} height={15} />
      </button>
    </div>
  );
}
