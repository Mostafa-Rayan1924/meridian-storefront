export function Badge({ children, tone = 'sale' }: { children: React.ReactNode; tone?: 'sale' | 'neutral' | 'accent' }) {
  const tones = {
    sale: 'bg-sale text-white',
    neutral: 'bg-ink/85 text-paper',
    accent: 'bg-accent-soft text-accent-dark',
  };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] ${tones[tone]}`}>{children}</span>;
}

export function StatusPill({ tone, children }: { tone: 'ok' | 'warn' | 'info' | 'muted'; children: React.ReactNode }) {
  const tones = {
    ok: 'bg-accent-soft text-accent-dark',
    warn: 'bg-[#FBEADF] text-sale',
    info: 'bg-[#E9EEF7] text-[#2A4A7F]',
    muted: 'bg-ink/5 text-ink-soft',
  };
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${tones[tone]}`}>{children}</span>;
}
