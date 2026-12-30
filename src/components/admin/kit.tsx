import type { ReactNode } from 'react';

export function PageHead({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[26px] leading-tight sm:text-[30px]">{title}</h1>
        {subtitle && <p className="mt-1 text-[12.5px] text-ink-soft">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Panel({ title, action, children, flush = false }: { title?: string; action?: ReactNode; children: ReactNode; flush?: boolean }) {
  return (
    <section className="card overflow-hidden">
      {(title || action) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
          {title && <h2 className="text-[14px] font-medium text-ink">{title}</h2>}
          {action}
        </div>
      )}
      <div className={flush ? '' : 'p-4 sm:p-5'}>{children}</div>
    </section>
  );
}

export function TableHead({ cols, labels }: { cols: string; labels: string[] }) {
  return (
    <div className={`hidden items-center gap-3 border-b border-line px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-mute sm:grid ${cols}`}>
      {labels.map((l) => (
        <span key={l}>{l}</span>
      ))}
    </div>
  );
}

export function Row({ cols, children }: { cols: string; children: ReactNode }) {
  return <div className={`grid items-center gap-2 border-b border-line px-4 py-3.5 last:border-0 sm:gap-3 ${cols}`}>{children}</div>;
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-ink-mute">{hint}</span>}
    </label>
  );
}

export function SmallBtn({ children, onClick, tone = 'ghost', disabled, type = 'button' }: { children: ReactNode; onClick?: () => void; tone?: 'ghost' | 'ink' | 'danger'; disabled?: boolean; type?: 'button' | 'submit' }) {
  const tones = {
    ghost: 'border border-line bg-surface text-ink hover:border-ink/30',
    ink: 'bg-ink text-paper hover:bg-ink/90',
    danger: 'border border-sale/30 text-sale hover:bg-sale/10',
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`rounded-full px-3 py-1.5 text-[11.5px] font-medium transition disabled:opacity-40 ${tones[tone]}`}>
      {children}
    </button>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: 'ok' | 'warn' }) {
  return (
    <div className="card px-4 py-4">
      <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-mute">{label}</p>
      <p className={`mt-2 font-display text-[26px] leading-none ${tone === 'warn' ? 'text-sale' : tone === 'ok' ? 'text-accent-dark' : 'text-ink'}`}>{value}</p>
      {hint && <p className="mt-1.5 text-[11.5px] text-ink-mute">{hint}</p>}
    </div>
  );
}

export function EmptyRow({ children }: { children: ReactNode }) {
  return <p className="px-4 py-10 text-center text-[12.5px] text-ink-mute">{children}</p>;
}
