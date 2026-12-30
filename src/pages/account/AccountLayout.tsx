import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { initials } from '@/lib/format';

const tabs = [
  { to: '/account', label: 'Overview', end: true },
  { to: '/account/orders', label: 'Orders' },
  { to: '/account/addresses', label: 'Addresses' },
  { to: '/account/profile', label: 'Profile' },
];

export function AccountLayout() {
  const { user } = useAuth();

  return (
    <div className="wrap py-10">
      <div className="flex items-center gap-3.5">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-[14px] font-semibold text-paper">
          {initials(user?.name ?? '')}
        </span>
        <div>
          <h1 className="text-[26px] leading-tight sm:text-[30px]">{user?.name}</h1>
          <p className="text-[12.5px] text-ink-mute">{user?.email}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[210px_1fr]">
        <nav className="flex gap-1 overflow-x-auto border-b border-line pb-1 no-scrollbar lg:flex-col lg:overflow-visible lg:border-0 lg:pb-0">
          {tabs.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={t.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3.5 py-2.5 text-[13px] transition ${
                  isActive ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-ink/[0.04] hover:text-ink'
                }`
              }
            >
              {t.label}
            </NavLink>
          ))}
        </nav>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
