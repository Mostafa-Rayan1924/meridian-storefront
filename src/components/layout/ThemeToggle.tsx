import { useTheme } from '@/context/ThemeContext';
import { IconMoon, IconSun } from '@/components/ui/Icons';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const dark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggle}
      className={`relative flex h-9 w-9 items-center justify-center rounded-full text-ink transition hover:bg-ink/[0.06] ${className}`}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light mode' : 'Dark mode'}
    >
      {dark ? <IconSun width={18} height={18} /> : <IconMoon width={18} height={18} />}
    </button>
  );
}
