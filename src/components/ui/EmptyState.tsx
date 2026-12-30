import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function EmptyState({ title, body, action, icon }: { title: string; body: string; action?: { label: string; to: string }; icon?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      {icon && <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink-soft">{icon}</div>}
      <h3 className="text-xl">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-ink-soft">{body}</p>
      {action && (
        <Link to={action.to} className="btn-primary mt-6">
          {action.label}
        </Link>
      )}
    </div>
  );
}
