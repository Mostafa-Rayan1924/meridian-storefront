import { Link } from 'react-router-dom';
import { IconArrowRight } from './Icons';

export function SectionHead({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: { label: string; to: string } }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-6">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="text-[28px] leading-tight sm:text-[34px]">{title}</h2>
      </div>
      {action && (
        <Link to={action.to} className="group hidden shrink-0 items-center gap-1.5 text-[13px] font-medium text-ink-soft transition hover:text-ink sm:inline-flex">
          {action.label}
          <IconArrowRight width={15} height={15} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
