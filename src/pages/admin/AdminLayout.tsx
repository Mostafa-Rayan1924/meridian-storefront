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
    <div className="wrap py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="mt-1 text-[24px] leading-tight sm:text-[28px]">Store dashboard</h1>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-ink-soft">
          <span className="hidden sm:inline">Signed in as {user?.email}</span>
          <Link to="/" className="rounded-full border border-line bg-surface px-3 py-1.5 transition hover:border-ink/30">
            View storefront
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[190px_1fr]">
        <nav className="flex gap-1 overflow-x-auto border-b border-line pb-2 no-scrollbar lg:flex-col lg:border-0 lg:pb-0">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-3 py-2 text-[12.5px] transition ${isActive ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-ink/[0.04] hover:text-ink'}`
              }
            >
              {l.label}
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
