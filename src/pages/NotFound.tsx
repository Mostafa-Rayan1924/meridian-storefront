import { Link } from 'react-router-dom';

export function NotFound() {
  return (
    <div className="wrap flex flex-col items-center py-24 text-center">
      <p className="font-display text-[80px] leading-none text-ink/20">404</p>
      <h1 className="mt-4 text-[30px]">This page is not in the catalogue</h1>
      <p className="mt-2 max-w-sm text-[13.5px] text-ink-soft">
        The link may be old, or the product may have been taken down.
      </p>
      <div className="mt-7 flex gap-2">
        <Link to="/" className="btn-primary">Back home</Link>
        <Link to="/products" className="btn-ghost">Shop all</Link>
      </div>
    </div>
  );
}
