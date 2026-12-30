import { IconStar } from './Icons';

export function Rating({ value, count, size = 14, className = '' }: { value: number; count?: number; size?: number; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`} title={`${value.toFixed(1)} out of 5`}>
      <span className="relative inline-flex" style={{ height: size }}>
        <span className="inline-flex text-line">
          {[0, 1, 2, 3, 4].map((i) => (
            <IconStar key={i} width={size} height={size} />
          ))}
        </span>
        <span className="absolute inset-0 overflow-hidden text-star" style={{ width: `${pct}%` }}>
          <span className="inline-flex">
            {[0, 1, 2, 3, 4].map((i) => (
              <IconStar key={i} width={size} height={size} />
            ))}
          </span>
        </span>
      </span>
      <span className="text-[12px] font-medium text-ink-soft">
        {value.toFixed(1)}
        {count != null && <span className="font-normal text-ink-mute"> ({count})</span>}
      </span>
    </span>
  );
}
