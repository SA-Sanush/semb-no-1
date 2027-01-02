import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useProgress } from '@react-three/drei';

const SESSION_KEY = 'semb_preloader_seen';
const MIN_READY_MS = 1550; // Breathe smoothly through drop + crack beat
const SAFETY_TIMEOUT_MS = 5500;

type Phase = 'drop' | 'impact' | 'split' | 'done';

/**
 * Shared jagged torn-paper edge profile (x: 0..100%, y offset around 50% in viewBox 0..100).
 * Top panel keeps everything ABOVE this line; bottom panel keeps everything BELOW it,
 * so the two halves interlock seamlessly when closed and reveal a fibrous torn seam when split.
 */
const TEAR_POINTS: Array<[number, number]> = [
  [0, 50], [4, 48.6], [8, 51.2], [12, 49.0], [16, 51.6], [20, 48.2],
  [24, 50.8], [28, 47.9], [32, 51.4], [36, 48.8], [40, 52.0], [44, 48.5],
  [48, 51.0], [52, 48.1], [56, 51.8], [60, 48.9], [64, 51.1], [68, 48.3],
  [72, 51.5], [76, 48.6], [80, 51.0], [84, 48.0], [88, 51.3], [92, 49.1],
  [96, 50.9], [100, 50],
];

const TOP_CURTAIN_POLY = `polygon(0% 0%, 100% 0%, ${[...TEAR_POINTS]
  .reverse()
  .map(([x, y]) => `${x}% ${y * 2}%`)
  .join(', ')})`;

const BOTTOM_CURTAIN_POLY = `polygon(${TEAR_POINTS.map(
  ([x, y]) => `${x}% ${(y - 50) * 2 + 4}%`,
).join(', ')}, 100% 100%, 0% 100%)`;

const TEAR_SVG_PATH = TEAR_POINTS.map(
  ([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x * 10} ${y}`,
).join(' ');

/**
 * Richly detailed horizontal roasted coffee bean split cleanly along an organic jagged line.
 * Each half sits inside its corresponding top/bottom curtain panel so the split moves in lockstep.
 */
function DetailedCoffeeBeanHalf({ side }: { side: 'top' | 'bottom' }) {
  const isTop = side === 'top';
  // Bean-local tear seam around y = 66 inside viewBox 0 0 180 132
  const seam =
    'M0 66 L14 63.5 L28 68.5 L42 64.2 L56 69 L72 63 L88 68.2 L104 63.8 L120 68.8 L136 64 L152 68.4 L166 64.8 L180 66';
  const clipPathD = isTop ? `${seam} L180 0 L0 0 Z` : `${seam} L180 132 L0 132 Z`;

  return (
    <svg
      viewBox="0 0 180 132"
      width={158}
      height={116}
      aria-hidden="true"
      className="pointer-events-none select-none overflow-visible"
    >
      <defs>
        <clipPath id={`bean-tear-clip-${side}`}>
          <path d={clipPathD} />
        </clipPath>
        <radialGradient id={`bean-roast-${side}`} cx="36%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#6B4226" />
          <stop offset="32%" stopColor="#422514" />
          <stop offset="68%" stopColor="#26140A" />
          <stop offset="100%" stopColor="#120904" />
        </radialGradient>
        <radialGradient id={`bean-oil-${side}`} cx="42%" cy="24%" r="36%">
          <stop offset="0%" stopColor="#E6CFA8" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#B8914A" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#B8914A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`bean-rim-${side}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DECAA8" stopOpacity="0.72" />
          <stop offset="50%" stopColor="#8C6F47" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#C8B598" stopOpacity="0.16" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#bean-tear-clip-${side})`}>
        {/* Main sculpted horizontal coffee bean silhouette */}
        <ellipse
          cx="90"
          cy="66"
          rx="74"
          ry="52"
          fill={`url(#bean-roast-${side})`}
          stroke={`url(#bean-rim-${side})`}
          strokeWidth="1.6"
        />

        {/* Curved surface oil sheen */}
        <ellipse cx="76" cy="44" rx="44" ry="20" fill={`url(#bean-oil-${side})`} />

        {/* Subtle organic roast texture contours & micro-grain speckles */}
        <path
          d="M32 48 C58 34, 114 34, 146 47"
          fill="none"
          stroke="#C8B598"
          strokeOpacity="0.12"
          strokeWidth="1"
        />
        <path
          d="M34 86 C64 98, 116 98, 148 84"
          fill="none"
          stroke="#0A0502"
          strokeOpacity="0.45"
          strokeWidth="1.4"
        />
        {[
          [44, 42, 1.3], [58, 36, 0.9], [74, 48, 1.1], [96, 38, 1.0], [118, 44, 1.2], [132, 50, 0.9],
          [48, 88, 1.1], [68, 94, 0.9], [86, 84, 1.2], [108, 92, 1.0], [126, 86, 1.3], [140, 78, 0.8],
          [34, 58, 0.9], [148, 60, 1.0], [64, 56, 0.8], [112, 76, 0.9],
        ].map(([cx, cy, r], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={r}
            fill={i % 2 === 0 ? '#0D0603' : '#8C6F47'}
            fillOpacity={i % 2 === 0 ? '0.45' : '0.22'}
          />
        ))}

        {/* Deep sculpted horizontal S-curve center crease */}
        <path
          d="M19 66 C48 53, 74 79, 92 66 C110 53, 136 77, 161 65"
          fill="none"
          stroke="#090402"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        {/* Delicate parchment chaff filament tucked inside the crease */}
        <path
          d="M21 66 C48 53.5, 74 78.5, 92 66 C110 53.5, 136 76.5, 159 65"
          fill="none"
          stroke="#D8C29F"
          strokeOpacity="0.46"
          strokeWidth="1.05"
          strokeLinecap="round"
        />

        {/* Fibrous warm torn-edge rim highlight right along the split line */}
        <path
          d={seam}
          fill="none"
          stroke="#E5D4B8"
          strokeOpacity="0.4"
          strokeWidth="1.15"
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

  // Preload fonts + studio backgrounds + safety timeout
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

  // Phase 1 → Phase 2 timing (slow smooth gravity drop: 0.0s → 1.15s)
  useEffect(() => {
    if (!shouldRender || reducedMotion) return;
    const t = window.setTimeout(() => {
      setPhase('impact');
      setDropComplete(true);
    }, 1150);
    return () => window.clearTimeout(t);
  }, [shouldRender, reducedMotion]);

  // Phase 2 → Phase 3 synchronized horizontal torn-paper split (slow 1.1s)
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
        }, 420);
      }, 180);
      return () => window.clearTimeout(t);
    }

    if (!dropComplete || !assetsReady) return;
    if (!threeDone && elapsed < SAFETY_TIMEOUT_MS - 700) return;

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
      }, 1180);
    }, waitMore);

    return () => window.clearTimeout(tSplit);
  }, [shouldRender, reducedMotion, dropComplete, assetsReady, threeActive, threeLoaded, threeTotal]);

  if (!shouldRender || phase === 'done') return null;

  if (reducedMotion) {
    return (
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'split' ? 0 : 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="pointer-events-none fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#1C140E]"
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
      {/* Top dark espresso curtain panel (jagged torn-paper bottom edge) */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '-104%' : '0%' }}
        transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-x-0 top-0 h-[52%] will-change-transform"
      >
        <div
          className="h-full w-full bg-[#1C140E]"
          style={{ clipPath: TOP_CURTAIN_POLY }}
        />

        {/* Subtle torn fibrous paper rim on top curtain */}
        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] w-full opacity-55"
        >
          <path
            d={TEAR_SVG_PATH}
            fill="none"
            stroke="#C8B598"
            strokeWidth="1.2"
            strokeOpacity="0.42"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Top half of detailed roasted coffee bean pinned flush to center seam */}
        <motion.div
          initial={{ y: '-46vh', rotate: -14, scale: 1 }}
          animate={
            phase === 'drop'
              ? { y: 0, rotate: 0, scale: 1 }
              : isImpact
                ? { y: 0, rotate: 0, scale: [1, 1.055, 1] }
                : { y: 0, rotate: -5, scale: 1 }
          }
          transition={
            phase === 'drop'
              ? { duration: 1.15, ease: [0.42, 0.02, 0.58, 0.98] }
              : isImpact
                ? { duration: 0.34, times: [0, 0.45, 1], ease: 'easeOut' }
                : { duration: 1.1, ease: [0.76, 0, 0.24, 1] }
          }
          className="pointer-events-none absolute bottom-[-39px] left-1/2 -translate-x-1/2 will-change-transform"
        >
          <DetailedCoffeeBeanHalf side="top" />
        </motion.div>
      </motion.div>

      {/* Bottom dark espresso curtain panel (interlocking jagged torn-paper top edge) */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '104%' : '0%' }}
        transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-x-0 bottom-0 h-[52%] will-change-transform"
      >
        <div
          className="h-full w-full bg-[#1C140E]"
          style={{ clipPath: BOTTOM_CURTAIN_POLY }}
        />

        {/* Subtle torn fibrous paper rim on bottom curtain */}
        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-0 h-[52%] w-full opacity-55"
        >
          <path
            d={TEAR_SVG_PATH}
            fill="none"
            stroke="#C8B598"
            strokeWidth="1.2"
            strokeOpacity="0.34"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Bottom half of detailed roasted coffee bean pinned flush to center seam */}
        <motion.div
          initial={{ y: '-46vh', rotate: -14, scale: 1 }}
          animate={
            phase === 'drop'
              ? { y: 0, rotate: 0, scale: 1 }
              : isImpact
                ? { y: 0, rotate: 0, scale: [1, 1.055, 1] }
                : { y: 0, rotate: 5, scale: 1 }
          }
          transition={
            phase === 'drop'
              ? { duration: 1.15, ease: [0.42, 0.02, 0.58, 0.98] }
              : isImpact
                ? { duration: 0.34, times: [0, 0.45, 1], ease: 'easeOut' }
                : { duration: 1.1, ease: [0.76, 0, 0.24, 1] }
          }
          className="pointer-events-none absolute top-[-39px] left-1/2 -translate-x-1/2 will-change-transform"
        >
          <DetailedCoffeeBeanHalf side="bottom" />
        </motion.div>

        {/* Quiet muted brass eyebrow anchored cleanly in the bottom panel */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: isSplitting ? 0 : 1 }}
          transition={{ duration: isSplitting ? 0.28 : 0.65, ease: 'easeOut' }}
          className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-[11px] font-medium tracking-[0.26em] whitespace-nowrap text-[#C8B598]/70 uppercase"
          style={{
            fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
          }}
        >
          SEMB · PREPARING DECOCTION
        </motion.p>
      </motion.div>

      {/* Brief horizontal warm-brass crack flash right along the jagged tear seam */}
      <motion.svg
        viewBox="0 0 1000 100"
        preserveAspectRatio="none"
        initial={{ opacity: 0 }}
        animate={{ opacity: isImpact ? [0, 0.85, 0.2] : 0 }}
        transition={{ duration: isImpact ? 0.38 : 0.2, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-x-0 top-1/2 h-16 w-full -translate-y-1/2"
      >
        <path
          d={TEAR_SVG_PATH}
          fill="none"
          stroke="#E5D4B8"
          strokeWidth="2.2"
          vectorEffect="non-scaling-stroke"
        />
      </motion.svg>
    </div>
  );
}
