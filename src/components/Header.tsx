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

function BrewerMarkIcon({ className, strokeWidth = 1.5 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 16 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M6.5 2h3" />
      <path d="M8 2v2" />
      <path d="M3.2 4.2h9.6l-.7 6.4H3.9l-.7-6.4Z" />
      <path d="M3.9 10.6h8.2l-.6 7H4.5l-.6-7Z" />
      <path d="M3 17.8h10" />
    </svg>
  );
}

export function Header({ cartCount, onOpenCart, onOpenUxNotes }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState<string>('');
  const [overHero, setOverHero] = useState<boolean>(location.pathname === '/');
  const [pastAnatomy, setPastAnatomy] = useState<boolean>(false);
  const [inBrewStory, setInBrewStory] = useState<boolean>(false);

  const isHome = location.pathname === '/';

  useEffect(() => {
    if (!isHome) {
      setActiveSection('');
      setOverHero(false);
      setPastAnatomy(false);
      setInBrewStory(false);
      return;
    }

    let ticking = false;
    const updateActive = () => {
      const heroThreshold = Math.max(160, window.innerHeight * 0.45);
      setOverHero(window.scrollY < heroThreshold);

      const brewEl = document.getElementById('brew-story');
      const specsEl = document.getElementById('specs');
      const enteredBrew = Boolean(brewEl && brewEl.getBoundingClientRect().top <= 96);
      const reachedIvorySpecs = Boolean(specsEl && specsEl.getBoundingClientRect().top <= 96);
      setPastAnatomy(enteredBrew);
      setInBrewStory(enteredBrew && !reachedIvorySpecs);

      const threshold = 56 + window.innerHeight * 0.25;
      let current = '';
      for (const item of SECTION_LINKS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = item.id;
        }
      }
      // Don't leave "Anatomy" highlighted while viewing the dark #brew-story / #buy-box bands
      if (enteredBrew && !reachedIvorySpecs) {
        const buyEl = document.getElementById('buy-box');
        if (buyEl && buyEl.getBoundingClientRect().top <= threshold) {
          current = '';
        } else {
          current = 'how-it-works';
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

  const transparent = isHome;

    const onAnatomyLight = transparent && !overHero && activeSection === 'anatomy' && !inBrewStory;
    const useLightText = transparent && (overHero || inBrewStory);
    const useDarkFixedText = onAnatomyLight || (transparent && pastAnatomy && !inBrewStory);

    return (
      <header
        className={
          transparent
            ? `fixed top-0 right-0 left-0 z-40 h-[84px] w-full border-none bg-transparent backdrop-blur-none transition-colors duration-300 ${
                useLightText
                  ? 'text-[#F5EFE4]'
                  : useDarkFixedText
                    ? 'text-[#1C140E]'
                    : 'text-ink-primary'
              }`
            : 'sticky top-0 z-40 h-14 border-b border-border bg-canvas/95 text-ink-primary backdrop-blur-sm transition-colors duration-200'
        }
      >
      {/* Soft top edge scrim strictly when floating transparently over the hero */}
      {transparent && overHero && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 left-0 -z-10 h-[96px]"
          style={{
            background: 'linear-gradient(to bottom, rgba(21,16,13,0.42), transparent)',
          }}
        />
      )}

      <div
        className={
          transparent
            ? 'flex h-full w-full items-center justify-between px-6 md:px-12 2xl:px-[96px]'
            : 'mx-auto flex h-full w-full max-w-[1200px] items-center justify-between gap-3 px-4 md:px-8'
        }
      >
        <Link
          to="/"
          aria-label={sembData.brand.name}
          className={`inline-flex items-center whitespace-nowrap font-serif font-semibold tracking-[0.12em] transition-colors duration-200 ${
            transparent
              ? `text-[22px] 2xl:text-[28px] ${
                  overHero || inBrewStory
                    ? 'text-[#F5EFE4]'
                    : onAnatomyLight || pastAnatomy
                      ? 'text-[#1C140E]'
                      : 'text-ink-primary'
                }`
              : 'text-base text-ink-primary'
          }`}
          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
        >
          {transparent ? (
            <>
              <span>S</span>
              <BrewerMarkIcon
                strokeWidth={1.65}
                className="mx-[2px] h-[25px] w-[20px] shrink-0 -translate-y-[1px]"
              />
              <span>MB</span>
            </>
          ) : (
            <>
              <BrewerMarkIcon
                strokeWidth={1.5}
                className="mr-2 h-5 w-4 shrink-0 -translate-y-[1px]"
              />
              <span>{sembData.brand.name}</span>
            </>
          )}
        </Link>

        <nav
          aria-label="Page sections"
          className={
            transparent
              ? 'hidden items-center gap-7 md:flex 2xl:gap-[44px]'
              : 'hidden items-center gap-6 md:flex'
          }
        >
          {isHome
            ? SECTION_LINKS.map((item) => {
                const active = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={
                      transparent
                        ? overHero || inBrewStory
                          ? active
                            ? 'text-[15px] font-semibold text-[#F5EFE4] transition-colors duration-300 whitespace-nowrap 2xl:text-[18px]'
                            : 'text-[15px] font-medium text-[#D8CEC0] hover:text-[#F5EFE4] transition-colors duration-300 whitespace-nowrap 2xl:text-[18px]'
                          : onAnatomyLight || pastAnatomy
                            ? active
                              ? 'text-[15px] font-semibold text-[#1C140E] transition-colors duration-300 whitespace-nowrap 2xl:text-[18px]'
                              : 'text-[15px] font-medium text-[#3E3228] hover:text-[#1C140E] transition-colors duration-300 whitespace-nowrap 2xl:text-[18px]'
                            : active
                              ? 'text-[15px] font-semibold text-ink-primary transition-colors duration-300 whitespace-nowrap 2xl:text-[18px]'
                              : 'text-[15px] font-medium text-ink-secondary hover:text-ink-primary transition-colors duration-300 whitespace-nowrap 2xl:text-[18px]'
                        : active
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

        <div className={transparent ? 'flex items-center gap-6 2xl:gap-[32px]' : 'flex items-center gap-5'}>
          <button
            type="button"
            onClick={onOpenUxNotes}
            className={`hidden h-9 items-center font-medium transition-colors duration-300 md:inline-flex whitespace-nowrap ${
              transparent
                ? overHero || inBrewStory
                  ? 'text-[15px] text-[#D8CEC0] hover:text-[#F5EFE4] 2xl:text-[18px]'
                  : onAnatomyLight || pastAnatomy
                    ? 'text-[15px] text-[#3E3228] hover:text-[#1C140E] 2xl:text-[18px]'
                    : 'text-[15px] text-ink-secondary hover:text-ink-primary 2xl:text-[18px]'
                : 'rounded-[4px] border border-border px-3 text-sm text-ink-secondary hover:bg-surface-hover hover:text-ink-primary'
            }`}
          >
            UX Notes
          </button>

          <button
            type="button"
            onClick={handleThemeToggle}
            aria-label={`Switch to ${theme === 'light' ? 'soft dark' : 'light'} mode`}
            className={`inline-flex h-9 items-center gap-1.5 font-medium transition-colors duration-300 whitespace-nowrap ${
              transparent
                ? overHero || inBrewStory
                  ? 'text-[15px] text-[#D8CEC0] hover:text-[#F5EFE4] 2xl:text-[18px]'
                  : onAnatomyLight || pastAnatomy
                    ? 'text-[15px] text-[#3E3228] hover:text-[#1C140E] 2xl:text-[18px]'
                    : 'text-[15px] text-ink-secondary hover:text-ink-primary 2xl:text-[18px]'
                : 'rounded-[4px] border border-border-strong px-2.5 text-sm text-ink-primary hover:bg-surface-hover'
            }`}
          >
            {!transparent &&
              (theme === 'light' ? (
                <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
              ))}
            <span className={transparent ? 'inline' : 'hidden sm:inline'}>Theme</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className={`inline-flex h-9 items-center gap-1.5 font-medium transition-colors duration-200 whitespace-nowrap ${
              transparent
                ? overHero || inBrewStory
                  ? 'text-[15px] text-[#F5EFE4] hover:text-[#F5EFE4]/80 2xl:text-[18px]'
                  : onAnatomyLight
                    ? 'text-[15px] text-[#1C140E] hover:text-[#3E3228] 2xl:text-[18px]'
                    : 'text-[15px] text-ink-primary hover:text-ink-secondary 2xl:text-[18px]'
                : 'rounded-[4px] border border-border-strong bg-surface px-3 text-sm text-ink-primary hover:bg-surface-hover'
            }`}
          >
            {!transparent && <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />}
            <span className="num-price">Cart ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
