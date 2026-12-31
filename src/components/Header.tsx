import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { useTheme } from '../lib/theme';
import sembData from '../data/sembData.json';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenUxNotes: () => void;
}

const SECTION_LINKS = [
  { id: 'anatomy', label: 'Anatomy' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'specs', label: 'Specs' },
  { id: 'faq', label: 'FAQ' },
] as const;

export function Header({ cartCount, onOpenCart, onOpenUxNotes }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState<string>('');

  const isHome = location.pathname === '/';

  useEffect(() => {
    if (!isHome) {
      setActiveSection('');
      return;
    }

    let ticking = false;
    const updateActive = () => {
      const threshold = 56 + window.innerHeight * 0.25;
      let current = '';
      for (const item of SECTION_LINKS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = item.id;
        }
      }
      setActiveSection(current);
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isHome]);

  const handleThemeToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (prefersReduced || !doc.startViewTransition) {
      toggleTheme();
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = doc.startViewTransition(() => {
      toggleTheme();
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 380,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {
        // Fallback already applied inside startViewTransition callback.
      });
  };

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-border bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full w-full max-w-[1200px] items-center justify-between gap-3 px-4 md:px-8">
        <Link
          to="/"
          className="text-base font-semibold tracking-tight text-ink-primary whitespace-nowrap"
        >
          {sembData.brand.name}
        </Link>

        <nav aria-label="Page sections" className="hidden items-center gap-6 lg:flex">
          {isHome
            ? SECTION_LINKS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={
                      active
                        ? 'nav-active-pill text-sm font-medium whitespace-nowrap'
                        : 'text-sm font-medium text-ink-secondary hover:text-ink-primary whitespace-nowrap'
                    }
                  >
                    {item.label}
                  </a>
                );
              })
            : [
                { to: '/about', label: 'About' },
                { to: '/pricing', label: 'Pricing' },
                { to: '/contact', label: 'Contact' },
              ].map((item) => {
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={
                      active
                        ? 'nav-active-pill text-sm font-medium whitespace-nowrap'
                        : 'text-sm font-medium text-ink-secondary hover:text-ink-primary whitespace-nowrap'
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleThemeToggle}
            aria-label={`Switch to ${theme === 'light' ? 'soft dark' : 'light'} mode`}
            className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-border-strong px-2.5 text-sm font-medium text-ink-primary hover:bg-surface-hover whitespace-nowrap"
          >
            {theme === 'light' ? (
              <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Theme</span>
          </button>

          <button
            type="button"
            onClick={onOpenUxNotes}
            className="hidden h-9 items-center rounded-[4px] border border-border px-3 text-sm font-medium text-ink-secondary hover:bg-surface-hover hover:text-ink-primary md:inline-flex whitespace-nowrap"
          >
            UX Notes
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-border-strong bg-surface px-3 text-sm font-medium text-ink-primary hover:bg-surface-hover whitespace-nowrap"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="num-price">Cart ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
