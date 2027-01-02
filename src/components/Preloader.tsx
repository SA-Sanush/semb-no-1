import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useProgress } from '@react-three/drei';
import { assetUrl } from '../lib/assetUrl';

const MIN_READY_MS = 1750;
const SAFETY_TIMEOUT_MS = 6500;
const CURTAIN_HEX = '#1F170F';

type Phase = 'load' | 'crack' | 'split' | 'done';

/**
 * Bold organic wavy vertical torn-paper seam (viewBox 0 0 80 1000, center around x = 40).
 * Matches the dramatic hand-torn paper edge from the reference video.
 */
const TEAR_POINTS: Array<[number, number]> = [
  [40, 0], [52, 42], [28, 92], [58, 148], [24, 212], [54, 276],
  [30, 336], [62, 398], [26, 462], [50, 524], [22, 588], [58, 652],
  [32, 718], [60, 782], [25, 846], [52, 912], [30, 962], [42, 1000],
];

const TEAR_LINE_D = TEAR_POINTS.map(
  ([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`,
).join(' ');

const LEFT_TEAR_FILL_D = `M 0 0 L 40 0 ${TEAR_POINTS.slice(1)
  .map(([x, y]) => `L ${x} ${y}`)
  .join(' ')} L 0 1000 Z`;

const RIGHT_TEAR_FILL_D = `M 80 0 L 40 0 ${TEAR_POINTS.slice(1)
  .map(([x, y]) => `L ${x} ${y}`)
  .join(' ')} L 80 1000 Z`;

// Tiny roasted coffee crumbs that scatter outward on the exact frame the bean cracks open
const CRUMBS = [
  { x: -118, y: -62, r: -48, s: 5.5 },
  { x: -148, y: 18, r: 32, s: 4 },
  { x: -96, y: 84, r: -25, s: 6.5 },
  { x: -162, y: -18, r: 64, s: 3.5 },
  { x: 122, y: -56, r: 42, s: 6 },
  { x: 152, y: 26, r: -38, s: 4.5 },
  { x: 102, y: 90, r: 28, s: 5.5 },
  { x: 168, y: -10, r: -60, s: 3.5 },
];

export function Preloader() {
  // Shows on every full page load / refresh; does not replay on internal route navigation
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

  // Lock page scrolling while preloader is active
  useEffect(() => {
    if (!mounted || phase === 'done') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mounted, phase]);

  // Preload fonts + studio images + both vertical 3D bean halves
  useEffect(() => {
    let cancelled = false;

    const preloadImg = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = assetUrl(src);
      });

    const fontsPromise =
      'fonts' in document ? document.fonts.ready.then(() => undefined) : Promise.resolve();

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

  // Phase timings: slow load line (0→1.25s), vertical crack (1.25→1.75s)
  useEffect(() => {
    if (reducedMotion) return;
    const tCrack = window.setTimeout(() => setPhase('crack'), 1250);
    const tReady = window.setTimeout(() => setLoadBeatDone(true), 1750);
    return () => {
      window.clearTimeout(tCrack);
      window.clearTimeout(tReady);
    };
  }, [reducedMotion]);

  // Trigger synchronized vertical torn-paper split once ready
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
    if (!threeDone && elapsed < SAFETY_TIMEOUT_MS - 800) return;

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
      {/* ─── LEFT CURTAIN PANEL (bold vertical torn-paper edge rips LEFT) ─── */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: isSplitting ? '-114%' : '0%' }}
        transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-y-0 left-0 w-[50%] will-change-transform"
      >
        <div className="h-full w-full" style={{ backgroundColor: CURTAIN_HEX }} />

        {/* Organic wavy vertical torn-paper flap extending right across centerline */}
        <svg
          viewBox="0 0 80 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 -right-[40px] h-full w-[80px] overflow-visible"
        >
          {/* Wide fibrous warm-parchment torn edge */}
          <path
            d={TEAR_LINE_D}
            fill="none"
            stroke="#EFE7D8"
            strokeOpacity={isSplitting ? 0.92 : isCrack ? 0.5 : 0}
            strokeWidth="12"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 220ms ease' }}
          />
          <path d={LEFT_TEAR_FILL_D} fill={CURTAIN_HEX} />
          <path
            d={TEAR_LINE_D}
            fill="none"
            stroke="#C8B598"
            strokeOpacity={isSplitting || isCrack ? 0.55 : 0}
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 220ms ease' }}
          />
        </svg>

        {/* Left half of vertical 3D roasted coffee bean */}
        <motion.div
          initial={{ scale: 0.94, opacity: 0, rotate: 0 }}
          animate={
            isSplitting
              ? { scale: 1, opacity: 1, rotate: -9, x: -16 }
              : isCrack
                ? { scale: [1, 1.06, 1], opacity: 1, rotate: 0, x: 0 }
                : { scale: 1, opacity: 1, rotate: 0, x: 0 }
          }
          transition={
            isSplitting
              ? { duration: 1.4, ease: [0.76, 0, 0.24, 1] }
              : isCrack
                ? { duration: 0.42, times: [0, 0.45, 1], ease: 'easeOut' }
                : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
          }
          className="pointer-events-none absolute top-1/2 -right-[132px] h-[264px] w-[264px] -translate-y-1/2 will-change-transform sm:-right-[148px] sm:h-[296px] sm:w-[296px]"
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
        className="absolute inset-y-0 right-0 w-[50%] will-change-transform"
      >
        <div className="h-full w-full" style={{ backgroundColor: CURTAIN_HEX }} />

        {/* Organic wavy vertical torn-paper flap extending left across centerline */}
        <svg
          viewBox="0 0 80 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-y-0 -left-[40px] h-full w-[80px] overflow-visible"
        >
          {/* Wide fibrous warm-parchment torn edge */}
          <path
            d={TEAR_LINE_D}
            fill="none"
            stroke="#EFE7D8"
            strokeOpacity={isSplitting ? 0.92 : isCrack ? 0.5 : 0}
            strokeWidth="12"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 220ms ease' }}
          />
          <path d={RIGHT_TEAR_FILL_D} fill={CURTAIN_HEX} />
          <path
            d={TEAR_LINE_D}
            fill="none"
            stroke="#C8B598"
            strokeOpacity={isSplitting || isCrack ? 0.55 : 0}
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 220ms ease' }}
          />
        </svg>

        {/* Right half of vertical 3D roasted coffee bean */}
        <motion.div
          initial={{ scale: 0.94, opacity: 0, rotate: 0 }}
          animate={
            isSplitting
              ? { scale: 1, opacity: 1, rotate: 9, x: 16 }
              : isCrack
                ? { scale: [1, 1.06, 1], opacity: 1, rotate: 0, x: 0 }
                : { scale: 1, opacity: 1, rotate: 0, x: 0 }
          }
          transition={
            isSplitting
              ? { duration: 1.4, ease: [0.76, 0, 0.24, 1] }
              : isCrack
                ? { duration: 0.42, times: [0, 0.45, 1], ease: 'easeOut' }
                : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }
          }
          className="pointer-events-none absolute top-1/2 -left-[132px] h-[264px] w-[264px] -translate-y-1/2 will-change-transform sm:-left-[148px] sm:h-[296px] sm:w-[296px]"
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
            className="pointer-events-none absolute top-1/2 left-1/2 rounded-[2px] bg-[#6E4427]"
          />
        ))}

      {/* Subtle warm amber progress line right beneath the 3D bean (matches reference) */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: isSplitting || isCrack ? 0 : 1 }}
        transition={{ duration: 0.25 }}
        className="pointer-events-none absolute top-[calc(50%+158px)] left-1/2 h-[2px] w-[150px] -translate-x-1/2 overflow-hidden rounded-full bg-[#C8B598]/18"
      >
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full origin-left bg-[#C8B598]"
        />
      </motion.div>

      {/* Vertical bright parchment tear line flashing briefly down the center right before rip */}
      <motion.div
        initial={{ scaleY: 0, opacity: 0 }}
        animate={
          isCrack
            ? { scaleY: 1, opacity: [0, 0.95, 0.45] }
            : isSplitting
              ? { scaleY: 1, opacity: 0 }
              : { scaleY: 0, opacity: 0 }
        }
        transition={{ duration: isCrack ? 0.48 : 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-y-0 left-1/2 w-[80px] origin-center -translate-x-1/2 will-change-transform"
      >
        <svg viewBox="0 0 80 1000" preserveAspectRatio="none" className="h-full w-full">
          <path
            d={TEAR_LINE_D}
            fill="none"
            stroke="#EFE7D8"
            strokeWidth="3.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </motion.div>
    </div>
  );
}
