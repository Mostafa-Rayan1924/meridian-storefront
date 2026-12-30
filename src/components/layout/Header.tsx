import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useLookups } from '@/context/LookupContext';
import { IconBag, IconClose, IconHeart, IconMenu, IconSearch, IconUser, IconChevronDown } from '@/components/ui/Icons';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { initials } from '@/lib/format';

const nav = [
  { label: 'All products', to: '/products' },
  { label: 'Categories', to: '/categories' },
  { label: 'Brands', to: '/brands' },
  { label: 'Offers', to: '/products?offer=1' },
];

export function Header() {
  const { user, logout } = useAuth();
  const { totals } = useCart();
  const { items: saved } = useWishlist();
  const { categories } = useLookups();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [term, setTerm] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = term.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
    setSearchOpen(false);
  };

  return (
    <header className={`sticky top-0 z-40 transition-colors ${scrolled ? 'border-b border-line bg-paper/90 backdrop-blur-md' : 'bg-paper'}`}>
      <div className="bg-inverse text-inverse-ink">
        <div className="wrap flex h-9 items-center justify-between text-[11px] tracking-wide">
          <p className="text-inverse-ink/80">Free delivery over $75 · 30-day returns</p>
          <p className="hidden text-inverse-ink/60 sm:block">Demo storefront, mock data, no real payments</p>
        </div>
      </div>

      <div className="wrap flex h-16 items-center gap-3 sm:h-[72px] sm:gap-6">
        <button
          type="button"
          className="-ml-1 rounded-full p-2 text-ink transition hover:bg-ink/5 lg:hidden"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
        >
          <IconMenu />
        </button>

        <Link to="/" className="group flex items-baseline gap-1.5">
          <span className="font-display text-[26px] leading-none tracking-tight text-ink sm:text-[28px]">Meridian</span>
          <span className="mb-0.5 h-1.5 w-1.5 rounded-full bg-accent transition-transform group-hover:scale-125" aria-hidden />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {nav.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end={item.to === '/products'}
              className={({ isActive }) =>
                `text-[13px] font-medium transition ${isActive && !item.to.includes('?') ? 'text-ink' : 'text-ink-soft hover:text-ink'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <form onSubmit={submitSearch} className="ml-auto hidden max-w-[260px] flex-1 items-center md:flex">
          <div className="flex w-full items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 transition focus-within:border-accent/50 focus-within:ring-2 focus-within:ring-accent/15">
            <IconSearch width={16} height={16} className="text-ink-mute" />
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className="w-full bg-transparent text-[13px] text-ink placeholder:text-ink-mute focus:outline-none"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-0.5 md:ml-0">
          {user && user.role !== 'user' && (
            <Link
              to="/admin"
              className="mr-1 hidden rounded-full border border-line px-3 py-1.5 text-[11.5px] font-medium text-ink transition hover:border-ink/30 sm:inline-block"
            >
              Admin
            </Link>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="rounded-full p-2 text-ink transition hover:bg-ink/5 md:hidden"
            aria-label="Search"
          >
            <IconSearch />
          </button>

          <div className="relative" ref={accountRef}>
            {user ? (
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                className="flex items-center gap-1 rounded-full p-1 text-ink transition hover:bg-ink/5"
                aria-label="Account menu"
                aria-expanded={accountOpen}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-paper">
                  {initials(user.name)}
                </span>
                <IconChevronDown width={14} height={14} className="hidden text-ink-mute sm:block" />
              </button>
            ) : (
              <Link to="/login" className="rounded-full p-2 text-ink transition hover:bg-ink/5" aria-label="Sign in">
                <IconUser />
              </Link>
            )}

            {accountOpen && user && (
              <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-card border border-line bg-surface p-1.5 shadow-lift">
                <div className="px-3 py-2">
                  <p className="truncate text-[13px] font-medium text-ink">{user.name}</p>
                  <p className="truncate text-[11px] text-ink-mute">{user.email}</p>
                </div>
                <div className="my-1 h-px bg-line" />
                {user.role !== 'user' && (
                  <Link to="/admin" className="block rounded-lg bg-accent-soft px-3 py-2 text-[13px] font-medium text-accent-dark transition hover:bg-accent/15">
                    Admin dashboard
                  </Link>
                )}
                {[
                  { label: 'Account overview', to: '/account' },
                  { label: 'My orders', to: '/account/orders' },
                  { label: 'Saved items', to: '/wishlist' },
                  { label: 'Addresses', to: '/account/addresses' },
                ].map((l) => (
                  <Link key={l.to} to={l.to} className="block rounded-lg px-3 py-2 text-[13px] text-ink-soft transition hover:bg-paper hover:text-ink">
                    {l.label}
                  </Link>
                ))}
                <div className="my-1 h-px bg-line" />
                <button
                  type="button"
                  onClick={() => void logout().then(() => navigate('/'))}
                  className="w-full rounded-lg px-3 py-2 text-left text-[13px] text-ink-soft transition hover:bg-paper hover:text-ink"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>

          <ThemeToggle />

          <Link to="/wishlist" className="relative rounded-full p-2 text-ink transition hover:bg-ink/5" aria-label={`Saved items (${saved.length})`}>
            <IconHeart />
            {saved.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-solid-ink">
                {saved.length}
              </span>
            )}
          </Link>

          <Link to="/cart" className="relative rounded-full p-2 text-ink transition hover:bg-ink/5" aria-label={`Bag (${totals.count})`}>
            <IconBag />
            {totals.count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-paper">
                {totals.count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-line bg-paper px-4 py-3 md:hidden">
          <form onSubmit={submitSearch} className="wrap flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5">
            <IconSearch width={16} height={16} className="text-ink-mute" />
            <input
              ref={inputRef}
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className="w-full bg-transparent text-sm focus:outline-none"
            />
          </form>
        </div>
      )}

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={() => setMenuOpen(false)} role="presentation" />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-xs flex-col bg-paper shadow-lift">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <span className="font-display text-2xl">Meridian</span>
              <button type="button" onClick={() => setMenuOpen(false)} className="rounded-full p-2 text-ink-soft" aria-label="Close menu">
                <IconClose />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              <nav className="flex flex-col gap-1">
                {nav.map((item) => (
                  <Link key={item.label} to={item.to} className="rounded-lg py-2.5 text-[15px] font-medium text-ink">
                    {item.label}
                  </Link>
                ))}
              </nav>
              <p className="eyebrow mt-6 mb-2">Categories</p>
              <div className="flex flex-col gap-0.5">
                {categories.map((c) => (
                  <Link key={c._id} to={`/categories/${c.slug}`} className="rounded-lg py-2 text-[14px] text-ink-soft">
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
            <div className="border-t border-line px-5 py-4">
              {user ? (
                <Link to="/account" className="btn-primary w-full">My account</Link>
              ) : (
                <div className="flex gap-2">
                  <Link to="/login" className="btn-primary flex-1">Sign in</Link>
                  <Link to="/signup" className="btn-ghost flex-1">Create account</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
