import { NavLink, Outlet, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const links = [
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/categories', label: 'Categories' },
  { to: '/admin/brands', label: 'Brands' },
  { to: '/admin/coupons', label: 'Coupons' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/site', label: 'Site' },
];

export function AdminLayout() {
  const { user } = useAuth();

  return (
    <div className="wrap py-7 sm:py-9">
      <div className="mb-5 flex items-center justify-between gap-3 lg:hidden">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-mute">Admin</p>
        <Link to="/" className="rounded-full border border-line bg-surface px-3 py-1.5 text-[12px] text-ink-soft transition hover:border-ink/25 hover:text-ink">
          View storefront
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[190px_1fr] lg:gap-10">
        <aside className="min-w-0">
          <div className="hidden lg:block">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-mute">Admin</p>
            <p className="mt-1 font-display text-[22px] leading-none text-ink">Meridian</p>
          </div>
          <nav className="mt-4 flex gap-1 overflow-x-auto pb-1 no-scrollbar lg:mt-6 lg:flex-col lg:overflow-visible lg:pb-0">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-2 text-[12.5px] transition ${
                    isActive ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-ink/[0.05] hover:text-ink'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-6 hidden lg:block">
            <p className="truncate text-[11.5px] text-ink-mute">{user?.email}</p>
            <Link to="/" className="mt-2 inline-block text-[12px] text-ink-soft underline-offset-4 transition hover:text-ink hover:underline">
              View storefront
            </Link>
          </div>
        </aside>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
