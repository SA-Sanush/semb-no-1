import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useProgress } from '@react-three/drei';
import { assetUrl } from '../lib/assetUrl';

const MIN_READY_MS = 1750;
const SAFETY_TIMEOUT_MS = 4200;
const FONT_RACE_MS = 900;
const CURTAIN_HEX = '#1F170F';

type Phase = 'load' | 'crack' | 'split' | 'done';

/**
 * Asymmetric, organic hand-torn vertical paper edge (viewBox 0 0 120 1000, center x = 60).
 * Irregular scallops + micro-tears replicate real heavy cotton cardstock ripping vertically.
 */
const TEAR_CURVE_D = [
  'M 60 0',
  'L 54 18 L 62 34 L 49 56 L 44 74 L 53 96 L 66 118',
  'L 61 138 L 73 162 L 68 184 L 52 206 L 40 228 L 46 248',
  'L 36 272 L 44 294 L 58 318 L 64 342 L 54 366 L 70 392',
  'L 63 414 L 77 438 L 69 462 L 51 486 L 45 508 L 57 532',
  'L 42 558 L 35 582 L 48 608 L 62 634 L 55 658 L 69 684',
  'L 76 708 L 60 734 L 48 758 L 41 784 L 54 810 L 67 836',
  'L 58 862 L 72 888 L 64 914 L 49 940 L 56 966 L 51 986 L 60 1000',
].join(' ');

const LEFT_TEAR_FILL_D = `${TEAR_CURVE_D} L 0 1000 L 0 0 Z`;
const RIGHT_TEAR_FILL_D = `${TEAR_CURVE_D} L 120 1000 L 120 0 Z`;

// Tiny roasted coffee crumbs that scatter outward on split
const CRUMBS = [
  { x: -124, y: -66, r: -48, s: 5.5 },
  { x: -156, y: 20, r: 32, s: 4 },
  { x: -98, y: 88, r: -25, s: 6.5 },
  { x: -168, y: -20, r: 64, s: 3.5 },
  { x: 126, y: -60, r: 42, s: 6 },
  { x: 158, y: 28, r: -38, s: 4.5 },
  { x: 106, y: 92, r: 28, s: 5.5 },
  { x: 174, y: -12, r: -60, s: 3.5 },
];

export function Preloader() {
  // Always plays on full page load / refresh; never replays on internal route clicks
  const [mounted, setMounted] = useState(true);
  const [phase, setPhase] = useState<Phase>('load');
  const [assetsReady, setAssetsReady] = useState(false);
  const [loadBeatDone, setLoadBeatDone] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const { active: threeActive, loaded: threeLoaded, total: threeTotal } = useProgress();
  const startedAtRef = useRef<number>(Date.now());
  const splitStartedRef = useRef(false);

  // Respect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Lock page scrolling while preloader covers viewport
  useEffect(() => {
    if (!mounted || phase === 'done') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mounted, phase]);

  // Preload bean halves + backgrounds + race fonts with snappy timeout (never stalls on unreachable CDN)
  useEffect(() => {
    let cancelled = false;

    const preloadImg = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = assetUrl(src);
      });

    const delay = (ms: number) =>
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, ms);
      });

    const fontsPromise =
      'fonts' in document
        ? Promise.race([document.fonts.ready.then(() => undefined), delay(FONT_RACE_MS)])
        : Promise.resolve();

    const imgsPromise = Promise.all([
      preloadImg('assets/preloader-bean-left.webp'),
      preloadImg('assets/preloader-bean-right.webp'),
      preloadImg('assets/how-it-works-bg.webp'),
      preloadImg('assets/buy-box-bg.webp'),
    ]).then(() => undefined);

    Promise.all([fontsPromise, imgsPromise]).then(() => {
      if (!cancelled) setAssetsReady(true);
    });

    const safety = window.setTimeout(() => {
      if (!cancelled) {
        setAssetsReady(true);
        setLoadBeatDone(true);
      }
    }, SAFETY_TIMEOUT_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
    };
  }, []);

  // Phase timings: smooth load line (0 → 1.25s), vertical crack beat (1.25 → 1.7s)
  useEffect(() => {
    if (reducedMotion) return;
    const tCrack = window.setTimeout(() => setPhase('crack'), 1250);
    const tReady = window.setTimeout(() => setLoadBeatDone(true), 1700);
    return () => {
      window.clearTimeout(tCrack);
      window.clearTimeout(tReady);
    };
  }, [reducedMotion]);

  // Trigger synchronized wavy vertical torn-paper split once ready
  useEffect(() => {
    if (splitStartedRef.current) return;
    const threeDone = !threeActive && (threeTotal === 0 || threeLoaded >= threeTotal);
    const elapsed = Date.now() - startedAtRef.current;

    if (reducedMotion) {
      if (!assetsReady) return;
      splitStartedRef.current = true;
      const t = window.setTimeout(() => {
        setPhase('split');
        window.setTimeout(() => {
          setPhase('done');
          setMounted(false);
        }, 420);
      }, 200);
      return () => window.clearTimeout(t);
    }

    if (!loadBeatDone || !assetsReady) return;
    if (!threeDone && elapsed < SAFETY_TIMEOUT_MS - 600) return;

    splitStartedRef.current = true;
    const waitMore = Math.max(0, MIN_READY_MS - elapsed);

    const tSplit = window.setTimeout(() => {
      setPhase('split');
      window.setTimeout(() => {
        setPhase('done');
        setMounted(false);
      }, 1500);
    }, waitMore);

    return () => window.clearTimeout(tSplit);
  }, [reducedMotion, loadBeatDone, assetsReady, threeActive, threeLoaded, threeTotal]);

  if (!mounted || phase === 'done') return null;

  if (reducedMotion) {
    return (
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'split' ? 0 : 1 }}
        transition={{ duration: 0.42, ease: 'easeOut' }}
        style={{ backgroundColor: CURTAIN_HEX }}
        className="pointer-events-none fixed inset-0 z-[9999] flex items-center justify-center"
      >
        <p className="text-[11px] font-medium tracking-[0.26em] text-[#C8B598]/75 uppercase">
          SEMB
        </p>
      </motion.div>
    );
  }

  const isCrack = phase === 'crack';
  const isSplitting = phase === 'split';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] overflow-hidden ${
        isSplitting ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* ─── LEFT CURTAIN PANEL (smooth organic vertical torn-paper edge rips LEFT) ─── */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: isSplitting ? '-114%' : '0%' }}
        transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-y-0 left-0 w-1/2 will-change-transform"
      >
        <div className="h-full w-full" style={{ backgroundColor: CURTAIN_HEX }} />

        {/* Organic wavy vertical torn-paper flap — fibrous rim only appears when splitting */}
        <svg
          viewBox="0 0 120 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 -right-[60px] z-[1] h-full w-[120px] overflow-visible"
        >
          <path
            d={TEAR_CURVE_D}
            fill="none"
            stroke="#F3ECDF"
            strokeOpacity={isSplitting ? 0.96 : 0}
            strokeWidth="16"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 180ms ease' }}
          />
          <path
            d={TEAR_CURVE_D}
            fill="none"
            stroke="#8C6F47"
            strokeOpacity={isSplitting ? 0.45 : 0}
            strokeWidth="6"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 180ms ease' }}
          />
          <path d={LEFT_TEAR_FILL_D} fill={CURTAIN_HEX} />
        </svg>

        {/* Left half of vertical 3D roasted coffee bean (layered above rim for crisp clean face) */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0, rotate: 0 }}
          animate={
            isSplitting
              ? { scale: 1, opacity: 1, rotate: -9, x: -18 }
              : isCrack
                ? { scale: [1, 1.055, 1], opacity: 1, rotate: 0, x: 0 }
                : { scale: 1, opacity: 1, rotate: 0, x: 0 }
          }
          transition={
            isSplitting
              ? { duration: 1.4, ease: [0.76, 0, 0.24, 1] }
              : isCrack
                ? { duration: 0.42, times: [0, 0.45, 1], ease: 'easeOut' }
                : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
          }
          className="pointer-events-none absolute top-1/2 -right-[132px] z-[10] h-[264px] w-[264px] -translate-y-1/2 will-change-transform sm:-right-[148px] sm:h-[296px] sm:w-[296px]"
        >
          <img
            src={assetUrl('assets/preloader-bean-left.webp')}
            alt=""
            width={512}
            height={512}
            className="h-full w-full object-contain"
          />
        </motion.div>
      </motion.div>

      {/* ─── RIGHT CURTAIN PANEL (interlocking wavy vertical torn-paper edge rips RIGHT) ─── */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: isSplitting ? '114%' : '0%' }}
        transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-y-0 right-0 w-1/2 will-change-transform"
      >
        <div className="h-full w-full" style={{ backgroundColor: CURTAIN_HEX }} />

        {/* Organic wavy vertical torn-paper flap — fibrous rim only appears when splitting */}
        <svg
          viewBox="0 0 120 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 -left-[60px] z-[1] h-full w-[120px] overflow-visible"
        >
          <path
            d={TEAR_CURVE_D}
            fill="none"
            stroke="#F3ECDF"
            strokeOpacity={isSplitting ? 0.96 : 0}
            strokeWidth="16"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 180ms ease' }}
          />
          <path
            d={TEAR_CURVE_D}
            fill="none"
            stroke="#8C6F47"
            strokeOpacity={isSplitting ? 0.45 : 0}
            strokeWidth="6"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 180ms ease' }}
          />
          <path d={RIGHT_TEAR_FILL_D} fill={CURTAIN_HEX} />
        </svg>

        {/* Right half of vertical 3D roasted coffee bean (layered above rim for crisp clean face) */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0, rotate: 0 }}
          animate={
            isSplitting
              ? { scale: 1, opacity: 1, rotate: 9, x: 18 }
              : isCrack
                ? { scale: [1, 1.055, 1], opacity: 1, rotate: 0, x: 0 }
                : { scale: 1, opacity: 1, rotate: 0, x: 0 }
          }
          transition={
            isSplitting
              ? { duration: 1.4, ease: [0.76, 0, 0.24, 1] }
              : isCrack
                ? { duration: 0.42, times: [0, 0.45, 1], ease: 'easeOut' }
                : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
          }
          className="pointer-events-none absolute top-1/2 -left-[132px] z-[10] h-[264px] w-[264px] -translate-y-1/2 will-change-transform sm:-left-[148px] sm:h-[296px] sm:w-[296px]"
        >
          <img
            src={assetUrl('assets/preloader-bean-right.webp')}
            alt=""
            width={512}
            height={512}
            className="h-full w-full object-contain"
          />
        </motion.div>
      </motion.div>

      {/* Tiny roasted coffee bean crumbs puffing outward on split */}
      {isSplitting &&
        CRUMBS.map((c, idx) => (
          <motion.span
            key={idx}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
            animate={{ x: c.x, y: c.y, opacity: 0, rotate: c.r, scale: 1.1 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: c.s, height: c.s * 0.72 }}
            className="pointer-events-none absolute top-1/2 left-1/2 z-[15] rounded-[2px] bg-[#6E4427]"
          />
        ))}

      {/* Subtle warm amber progress line right beneath the 3D bean (z-20 so seam never crosses it) */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: isSplitting || isCrack ? 0 : 1 }}
        transition={{ duration: 0.22 }}
        className="pointer-events-none absolute top-[calc(50%+158px)] left-1/2 z-[20] h-[2px] w-[150px] -translate-x-1/2 overflow-hidden rounded-full bg-[#C8B598]/18"
      >
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full origin-left bg-[#C8B598]"
        />
      </motion.div>

      {/* Single clean vertical wavy crack drawing down center only during crack beat */}
      <motion.div
        initial={{ scaleY: 0, opacity: 0 }}
        animate={
          isCrack
            ? { scaleY: 1, opacity: [0, 0.85, 0.35] }
            : { scaleY: 0, opacity: 0 }
        }
        transition={{ duration: isCrack ? 0.42 : 0.14, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-y-0 left-1/2 z-[12] w-[120px] origin-center -translate-x-1/2 will-change-transform"
      >
        <svg viewBox="0 0 120 1000" preserveAspectRatio="none" className="h-full w-full">
          <path
            d={TEAR_CURVE_D}
            fill="none"
            stroke="#F3ECDF"
            strokeWidth="2.8"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </motion.div>
    </div>
  );
}
