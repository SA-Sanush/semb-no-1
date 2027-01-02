import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useProgress } from '@react-three/drei';

const SESSION_KEY = 'semb_preloader_seen';
const MIN_READY_MS = 1000; // Wait at least through gravity drop + crack beat
const SAFETY_TIMEOUT_MS = 4500;

type Phase = 'drop' | 'impact' | 'split' | 'done';

/**
 * Sculptural roasted coffee bean half rendered via crisp SVG clip path.
 * Each half sits flush inside its corresponding 50vw curtain panel so
 * the bean splits in exact mathematical lockstep when the doors slide apart.
 */
function CoffeeBeanHalf({ side }: { side: 'left' | 'right' }) {
  const isLeft = side === 'left';
  return (
    <svg
      viewBox="0 0 120 156"
      width={96}
      height={125}
      aria-hidden="true"
      className="pointer-events-none select-none overflow-visible"
    >
      <defs>
        <clipPath id={`bean-clip-${side}`}>
          {isLeft ? (
            <path d="M0 0 H62 C52 38, 69 62, 60 80 C51 98, 67 124, 58 156 H0 Z" />
          ) : (
            <path d="M120 0 H62 C52 38, 69 62, 60 80 C51 98, 67 124, 58 156 H120 Z" />
          )}
        </clipPath>
        <radialGradient id={`bean-body-${side}`} cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#4A2D1A" />
          <stop offset="52%" stopColor="#2A170C" />
          <stop offset="100%" stopColor="#140B06" />
        </radialGradient>
        <linearGradient id={`bean-rim-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C8B598" stopOpacity="0.65" />
          <stop offset="48%" stopColor="#8C6F47" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#C8B598" stopOpacity="0.12" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#bean-clip-${side})`}>
        {/* Roasted bean outer silhouette */}
        <ellipse
          cx="60"
          cy="78"
          rx="46"
          ry="66"
          fill={`url(#bean-body-${side})`}
          stroke={`url(#bean-rim-${side})`}
          strokeWidth="1.6"
        />
        {/* Subtle inner shoulder highlight */}
        <ellipse
          cx={isLeft ? '42' : '78'}
          cy="58"
          rx="18"
          ry="34"
          fill="#8C6F47"
          fillOpacity={isLeft ? '0.09' : '0.05'}
        />
        {/* Classic S-curve center crease */}
        <path
          d="M62 12 C52 44, 69 64, 60 80 C51 96, 67 120, 58 144"
          fill="none"
          stroke="#0E0703"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M62 12 C52 44, 69 64, 60 80 C51 96, 67 120, 58 144"
          fill="none"
          stroke="#C8B598"
          strokeOpacity="0.38"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function Preloader() {
  const [shouldRender, setShouldRender] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [phase, setPhase] = useState<Phase>('drop');
  const [assetsReady, setAssetsReady] = useState(false);
  const [dropComplete, setDropComplete] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const { active: threeActive, loaded: threeLoaded, total: threeTotal } = useProgress();
  const startedAtRef = useRef<number>(Date.now());
  const readyTriggeredRef = useRef(false);

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (!shouldRender) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [shouldRender]);

  // Lock body scroll while preloader is visible
  useEffect(() => {
    if (!shouldRender || phase === 'done') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [shouldRender, phase]);

  // Track fonts + key studio background images + safety timeout
  useEffect(() => {
    if (!shouldRender) return;
    let cancelled = false;
    const base = import.meta.env.BASE_URL;

    const preloadImage = (path: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = `${base}${path}`;
      });

    const fontsPromise =
      'fonts' in document ? document.fonts.ready.then(() => undefined) : Promise.resolve();

    const imagesPromise = Promise.all([
      preloadImage('assets/how-it-works-bg.webp'),
      preloadImage('assets/buy-box-bg.webp'),
    ]).then(() => undefined);

    Promise.all([fontsPromise, imagesPromise]).then(() => {
      if (!cancelled) setAssetsReady(true);
    });

    const safety = window.setTimeout(() => {
      if (!cancelled) {
        setAssetsReady(true);
        setDropComplete(true);
      }
    }, SAFETY_TIMEOUT_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
    };
  }, [shouldRender]);

  // Phase 1 → Phase 2 timing (gravity drop 0.0s → 0.75s)
  useEffect(() => {
    if (!shouldRender || reducedMotion) return;
    const t = window.setTimeout(() => {
      setPhase('impact');
      setDropComplete(true);
    }, 760);
    return () => window.clearTimeout(t);
  }, [shouldRender, reducedMotion]);

  // Coordinate Phase 2 → Phase 3 split once assets + 3D model + min time are ready
  useEffect(() => {
    if (!shouldRender || readyTriggeredRef.current) return;
    const threeDone = !threeActive && (threeTotal === 0 || threeLoaded >= threeTotal);
    const elapsed = Date.now() - startedAtRef.current;

    if (reducedMotion) {
      if (!assetsReady) return;
      readyTriggeredRef.current = true;
      const t = window.setTimeout(() => {
        setPhase('split');
        window.setTimeout(() => {
          try {
            window.sessionStorage.setItem(SESSION_KEY, '1');
          } catch {
            // ignore storage errors
          }
          setPhase('done');
          setShouldRender(false);
        }, 380);
      }, 150);
      return () => window.clearTimeout(t);
    }

    if (!dropComplete || !assetsReady) return;
    // Wait gently for 3D scene if still actively downloading, unless near safety timeout
    if (!threeDone && elapsed < SAFETY_TIMEOUT_MS - 600) return;

    readyTriggeredRef.current = true;
    const waitMore = Math.max(0, MIN_READY_MS - elapsed);

    const tSplit = window.setTimeout(() => {
      setPhase('split');
      window.setTimeout(() => {
        try {
          window.sessionStorage.setItem(SESSION_KEY, '1');
        } catch {
          // ignore storage errors
        }
        setPhase('done');
        setShouldRender(false);
      }, 760);
    }, waitMore);

    return () => window.clearTimeout(tSplit);
  }, [shouldRender, reducedMotion, dropComplete, assetsReady, threeActive, threeLoaded, threeTotal]);

  if (!shouldRender || phase === 'done') return null;

  // Reduced-motion gentle fade-out
  if (reducedMotion) {
    return (
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'split' ? 0 : 1 }}
        transition={{ duration: 0.36, ease: 'easeOut' }}
        className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#1C140E] pointer-events-none"
      >
        <p className="text-[11px] font-medium tracking-[0.26em] text-[#C8B598]/75 uppercase">
          SEMB · PREPARING DECOCTION
        </p>
      </motion.div>
    );
  }

  const isImpact = phase === 'impact';
  const isSplitting = phase === 'split';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] overflow-hidden ${
        isSplitting ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Left dark espresso curtain panel + left bean half */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: isSplitting ? '-100%' : '0%' }}
        transition={{ duration: 0.72, ease: [0.77, 0, 0.175, 1] }}
        className="absolute inset-y-0 left-0 w-1/2 bg-[#1C140E] will-change-transform"
      >
        {/* Left bean half pinned to exact right seam of left curtain */}
        <motion.div
          initial={{ y: '-48vh', rotate: -18, scale: 1 }}
          animate={
            phase === 'drop'
              ? { y: 0, rotate: 0, scale: 1 }
              : isImpact
                ? { y: 0, rotate: 0, scale: [1, 1.06, 1] }
                : { y: 0, rotate: -12, scale: 1 }
          }
          transition={
            phase === 'drop'
              ? { duration: 0.75, ease: [0.55, 0.055, 0.675, 0.19] }
              : isImpact
                ? { duration: 0.22, times: [0, 0.45, 1], ease: 'easeOut' }
                : { duration: 0.72, ease: [0.77, 0, 0.175, 1] }
          }
          className="pointer-events-none absolute top-1/2 right-[-48px] -translate-y-1/2 will-change-transform"
        >
          <CoffeeBeanHalf side="left" />
        </motion.div>
      </motion.div>

      {/* Right dark espresso curtain panel + right bean half */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: isSplitting ? '100%' : '0%' }}
        transition={{ duration: 0.72, ease: [0.77, 0, 0.175, 1] }}
        className="absolute inset-y-0 right-0 w-1/2 bg-[#1C140E] will-change-transform"
      >
        {/* Right bean half pinned to exact left seam of right curtain */}
        <motion.div
          initial={{ y: '-48vh', rotate: -18, scale: 1 }}
          animate={
            phase === 'drop'
              ? { y: 0, rotate: 0, scale: 1 }
              : isImpact
                ? { y: 0, rotate: 0, scale: [1, 1.06, 1] }
                : { y: 0, rotate: 12, scale: 1 }
          }
          transition={
            phase === 'drop'
              ? { duration: 0.75, ease: [0.55, 0.055, 0.675, 0.19] }
              : isImpact
                ? { duration: 0.22, times: [0, 0.45, 1], ease: 'easeOut' }
                : { duration: 0.72, ease: [0.77, 0, 0.175, 1] }
          }
          className="pointer-events-none absolute top-1/2 left-[-48px] -translate-y-1/2 will-change-transform"
        >
          <CoffeeBeanHalf side="right" />
        </motion.div>
      </motion.div>

      {/* Whisper-subtle vertical brushed-brass seam flashing briefly on impact */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isImpact ? [0, 0.6, 0.18] : isSplitting ? 0 : 0 }}
        transition={{ duration: isImpact ? 0.22 : 0.18, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-[#C8B598]"
      />

      {/* Minimal muted brass eyebrow near bottom */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: isSplitting ? 0 : 1 }}
        transition={{ duration: isSplitting ? 0.22 : 0.45, ease: 'easeOut' }}
        className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-[11px] font-medium tracking-[0.26em] whitespace-nowrap text-[#C8B598]/70 uppercase"
        style={{
          fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
        }}
      >
        SEMB · PREPARING DECOCTION
      </motion.p>
    </div>
  );
}
