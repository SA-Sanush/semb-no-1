import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useProgress } from '@react-three/drei';
import { assetUrl } from '../lib/assetUrl';

const MIN_READY_MS = 2050; // Breathe smoothly through slow drop + rip-across beat
const SAFETY_TIMEOUT_MS = 6500;

type Phase = 'drop' | 'impact' | 'split' | 'done';

/**
 * High-frequency organic torn-paper horizontal path (viewBox 0 0 1200 44, center around y = 22).
 * Both curtains share this exact edge so they interlock seamlessly when closed and expose a
 * realistic deckled parchment fiber rim when tearing open vertically.
 */
const TEAR_POINTS: Array<[number, number]> = [
  [0, 22], [18, 17], [38, 25], [58, 19], [76, 27], [98, 15], [120, 24],
  [144, 18], [166, 28], [190, 16], [216, 26], [240, 18], [268, 29], [292, 15],
  [320, 25], [346, 17], [374, 28], [402, 16], [428, 26], [456, 18], [484, 27],
  [512, 14], [540, 25], [568, 17], [596, 26], [622, 15], [650, 28], [678, 17],
  [706, 26], [734, 16], [762, 27], [790, 18], [818, 28], [846, 15], [872, 25],
  [900, 17], [928, 27], [954, 16], [982, 26], [1010, 18], [1038, 27], [1066, 15],
  [1094, 25], [1120, 18], [1148, 26], [1174, 19], [1200, 22],
];

const TEAR_LINE_D = TEAR_POINTS.map(
  ([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`,
).join(' ');

const TOP_TEAR_FILL_D = `M 0 0 L 1200 0 L 1200 22 ${TEAR_POINTS.slice(0, -1)
  .reverse()
  .map(([x, y]) => `L ${x} ${y}`)
  .join(' ')} Z`;

const BOTTOM_TEAR_FILL_D = `M 0 44 L 0 22 ${TEAR_POINTS.slice(1)
  .map(([x, y]) => `L ${x} ${y}`)
  .join(' ')} L 1200 44 Z`;

// Display dimensions matching cut WebP ratio (440 x 291 -> horizontal)
const BEAN_W = 240;
const BEAN_H = Math.round(BEAN_W * (291 / 440)); // 159px
const BEAN_SPLIT_Y = Math.round(BEAN_H * 0.49); // 78px (matches exact cut mid)

export function Preloader() {
  // Always shows on full page load / refresh; does NOT replay on internal route changes
  const [mounted, setMounted] = useState(true);
  const [phase, setPhase] = useState<Phase>('drop');
  const [assetsReady, setAssetsReady] = useState(false);
  const [impactDone, setImpactDone] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const { active: threeActive, loaded: threeLoaded, total: threeTotal } = useProgress();
  const startedAtRef = useRef<number>(Date.now());
  const splitStartedRef = useRef(false);

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Lock body scroll while preloader covers viewport
  useEffect(() => {
    if (!mounted || phase === 'done') return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mounted, phase]);

  // Preload fonts + studio images + both bean halves + safety timeout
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
      preloadImg('assets/preloader-bean-top.webp'),
      preloadImg('assets/preloader-bean-bottom.webp'),
      preloadImg('assets/how-it-works-bg.webp'),
      preloadImg('assets/buy-box-bg.webp'),
    ]).then(() => undefined);

    Promise.all([fontsPromise, imgsPromise]).then(() => {
      if (!cancelled) setAssetsReady(true);
    });

    const safety = window.setTimeout(() => {
      if (!cancelled) {
        setAssetsReady(true);
        setImpactDone(true);
      }
    }, SAFETY_TIMEOUT_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
    };
  }, []);

  // Phase 1 → Phase 2 (slow weighted drop: 0.0s → 1.4s, then tear-across crack: 1.4s → 2.05s)
  useEffect(() => {
    if (reducedMotion) return;
    const tImpact = window.setTimeout(() => setPhase('impact'), 1400);
    const tRipReady = window.setTimeout(() => setImpactDone(true), 2050);
    return () => {
      window.clearTimeout(tImpact);
      window.clearTimeout(tRipReady);
    };
  }, [reducedMotion]);

  // Phase 2 → Phase 3 (slow horizontal torn-paper split: 1.4s duration)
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
        }, 450);
      }, 200);
      return () => window.clearTimeout(t);
    }

    if (!impactDone || !assetsReady) return;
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
  }, [reducedMotion, impactDone, assetsReady, threeActive, threeLoaded, threeTotal]);

  if (!mounted || phase === 'done') return null;

  if (reducedMotion) {
    return (
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'split' ? 0 : 1 }}
        transition={{ duration: 0.42, ease: 'easeOut' }}
        className="pointer-events-none fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#1C140E]"
      >
        <p className="text-[11px] font-medium tracking-[0.26em] text-[#C8B598]/75 uppercase">
          SEMB · PREPARING DECOCTION
        </p>
      </motion.div>
    );
  }

  const isDrop = phase === 'drop';
  const isImpact = phase === 'impact';
  const isSplitting = phase === 'split';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[9999] overflow-hidden ${
        isSplitting ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* ─── TOP CURTAIN PANEL (tears UP with jagged deckled paper edge) ─── */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '-112%' : '0%' }}
        transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-x-0 top-0 h-[50%] will-change-transform"
      >
        {/* Solid top dark espresso field */}
        <div className="h-full w-full bg-[#1C140E]" />

        {/* Jagged torn-paper bottom flap extending 22px below 50% centerline */}
        <svg
          viewBox="0 0 1200 44"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-[22px] h-[44px] w-full overflow-visible"
        >
          {/* Fibrous parchment paper rim revealed along the tear */}
          <path
            d={TEAR_LINE_D}
            fill="none"
            stroke="#E7DAC4"
            strokeOpacity={isSplitting ? 0.72 : 0.08}
            strokeWidth="5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 240ms ease' }}
          />
          <path d={TOP_TEAR_FILL_D} fill="#1C140E" />
          <path
            d={TEAR_LINE_D}
            fill="none"
            stroke="#C8B598"
            strokeOpacity={isImpact || isSplitting ? 0.55 : 0}
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 240ms ease' }}
          />
        </svg>

        {/* TOP HALF of real horizontal roasted coffee bean (locked to top curtain) */}
        <motion.div
          initial={{ y: '-48vh', rotate: -12, scale: 1 }}
          animate={
            isDrop
              ? { y: 0, rotate: 0, scale: 1 }
              : isImpact
                ? { y: 0, rotate: 0, scale: [1, 1.055, 1] }
                : { y: 0, rotate: -4.5, scale: 1 }
          }
          transition={
            isDrop
              ? { duration: 1.4, ease: [0.38, 0.04, 0.56, 0.98] }
              : isImpact
                ? { duration: 0.42, times: [0, 0.45, 1], ease: 'easeOut' }
                : { duration: 1.4, ease: [0.76, 0, 0.24, 1] }
          }
          style={{
            width: `${BEAN_W}px`,
            height: `${BEAN_H}px`,
            bottom: `-${BEAN_H - BEAN_SPLIT_Y}px`,
          }}
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 will-change-transform"
        >
          <img
            src={assetUrl('assets/preloader-bean-top.webp')}
            alt=""
            width={440}
            height={291}
            className="h-full w-full object-contain"
          />
        </motion.div>
      </motion.div>

      {/* ─── BOTTOM CURTAIN PANEL (tears DOWN with interlocking deckled edge) ─── */}
      <motion.div
        initial={{ y: '0%' }}
        animate={{ y: isSplitting ? '112%' : '0%' }}
        transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
        className="absolute inset-x-0 bottom-0 h-[50%] will-change-transform"
      >
        {/* Solid bottom dark espresso field */}
        <div className="h-full w-full bg-[#1C140E]" />

        {/* Jagged torn-paper top flap extending 22px above 50% centerline */}
        <svg
          viewBox="0 0 1200 44"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -top-[22px] h-[44px] w-full overflow-visible"
        >
          {/* Fibrous parchment paper rim revealed along the tear */}
          <path
            d={TEAR_LINE_D}
            fill="none"
            stroke="#E7DAC4"
            strokeOpacity={isSplitting ? 0.68 : 0.08}
            strokeWidth="5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 240ms ease' }}
          />
          <path d={BOTTOM_TEAR_FILL_D} fill="#1C140E" />
          <path
            d={TEAR_LINE_D}
            fill="none"
            stroke="#C8B598"
            strokeOpacity={isImpact || isSplitting ? 0.45 : 0}
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
            style={{ transition: 'stroke-opacity 240ms ease' }}
          />
        </svg>

        {/* BOTTOM HALF of real horizontal roasted coffee bean (locked to bottom curtain) */}
        <motion.div
          initial={{ y: '-48vh', rotate: -12, scale: 1 }}
          animate={
            isDrop
              ? { y: 0, rotate: 0, scale: 1 }
              : isImpact
                ? { y: 0, rotate: 0, scale: [1, 1.055, 1] }
                : { y: 0, rotate: 4.5, scale: 1 }
          }
          transition={
            isDrop
              ? { duration: 1.4, ease: [0.38, 0.04, 0.56, 0.98] }
              : isImpact
                ? { duration: 0.42, times: [0, 0.45, 1], ease: 'easeOut' }
                : { duration: 1.4, ease: [0.76, 0, 0.24, 1] }
          }
          style={{
            width: `${BEAN_W}px`,
            height: `${BEAN_H}px`,
            top: `-${BEAN_SPLIT_Y}px`,
          }}
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 will-change-transform"
        >
          <img
            src={assetUrl('assets/preloader-bean-bottom.webp')}
            alt=""
            width={440}
            height={291}
            className="h-full w-full object-contain"
          />
        </motion.div>

        {/* Quiet muted brass eyebrow inside bottom panel */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: isSplitting ? 0 : 1 }}
          transition={{ duration: isSplitting ? 0.35 : 0.75, ease: 'easeOut' }}
          className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 text-[11px] font-medium tracking-[0.26em] whitespace-nowrap text-[#C8B598]/72 uppercase"
          style={{
            fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
          }}
        >
          SEMB · PREPARING DECOCTION
        </motion.p>
      </motion.div>

      {/* Center-to-edge horizontal tear crack drawing outward right before split */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={
          isImpact
            ? { scaleX: 1, opacity: [0, 0.95, 0.4] }
            : isSplitting
              ? { scaleX: 1, opacity: 0 }
              : { scaleX: 0, opacity: 0 }
        }
        transition={{ duration: isImpact ? 0.58 : 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-x-0 top-1/2 h-[44px] origin-center -translate-y-1/2 will-change-transform"
      >
        <svg viewBox="0 0 1200 44" preserveAspectRatio="none" className="h-full w-full">
          <path
            d={TEAR_LINE_D}
            fill="none"
            stroke="#E7DAC4"
            strokeWidth="2.4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </motion.div>
    </div>
  );
}
