import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { assetUrl } from '../lib/assetUrl';

/**
 * 44 uneven points forming an organic hand-torn vertical paper edge:
 * gentle S-bend near top, broad natural drift through middle, S-bend near bottom,
 * plus subtle irregular fiber roughness. Zero repeating sawtooth!
 */
const OUTER_EDGE: Array<[number, number]> = [
  [50.0, 0.0], [49.1, 2.1], [48.6, 4.4], [49.0, 6.7], [50.4, 9.2], [51.9, 11.6],
  [52.6, 13.8], [52.1, 16.2], [51.4, 18.5], [52.3, 21.0], [50.8, 23.6], [49.5, 25.9],
  [48.9, 28.4], [48.2, 30.8], [49.1, 33.1], [48.4, 35.6], [47.7, 38.0], [48.3, 40.5],
  [49.6, 42.9], [50.2, 45.2], [49.7, 47.6], [50.5, 50.0], [51.2, 52.4], [50.4, 54.9],
  [49.8, 57.3], [51.0, 59.8], [52.1, 62.2], [52.7, 64.6], [51.9, 67.1], [51.1, 69.5],
  [50.0, 72.0], [48.8, 74.4], [47.9, 76.9], [48.5, 79.3], [47.6, 81.8], [48.4, 84.2],
  [49.3, 86.7], [50.7, 89.2], [52.0, 91.6], [52.4, 93.9], [51.3, 96.2], [50.6, 98.1],
  [50.1, 99.3], [50.0, 100.0],
];

// Uneven 3–6vw cream (#F1E5D1) torn-paper strip widths per vertex (varies organically)
const LEFT_CREAM_WIDTHS = [
  4.1, 3.6, 4.8, 5.2, 3.9, 3.2, 4.5, 5.6, 4.9, 3.5, 4.2, 5.4, 4.0, 3.3, 4.7, 5.8,
  4.4, 3.7, 5.1, 4.3, 3.1, 4.6, 5.5, 4.0, 3.8, 5.0, 4.2, 3.4, 4.9, 5.7, 4.1, 3.6,
  4.8, 5.3, 3.9, 3.3, 4.5, 5.2, 4.0, 3.7, 4.9, 5.4, 4.2, 4.1,
];

const RIGHT_CREAM_WIDTHS = [
  3.8, 4.9, 5.4, 3.6, 4.2, 5.7, 4.5, 3.3, 4.8, 5.2, 3.9, 4.1, 5.6, 4.3, 3.5, 4.9,
  5.3, 3.8, 4.4, 5.8, 4.1, 3.4, 4.7, 5.1, 3.9, 4.6, 5.5, 4.0, 3.2, 4.8, 5.4, 3.7,
  4.3, 5.6, 4.5, 3.6, 4.9, 5.1, 3.8, 4.2, 5.3, 4.0, 3.5, 3.8,
];

const LEFT_OUTER_CLIP = `polygon(0% 0%, ${OUTER_EDGE.map(([x, y]) => `${x}% ${y}%`).join(', ')}, 0% 100%)`;
const RIGHT_OUTER_CLIP = `polygon(100% 0%, ${OUTER_EDGE.map(([x, y]) => `${x}% ${y}%`).join(', ')}, 100% 100%)`;

const LEFT_CREAM_STRIP_CLIP = `polygon(${OUTER_EDGE.map(([x, y]) => `${x}% ${y}%`).join(', ')}, ${[
  ...OUTER_EDGE,
]
  .reverse()
  .map(([x, y], i) => `${(x - LEFT_CREAM_WIDTHS[LEFT_CREAM_WIDTHS.length - 1 - i]).toFixed(2)}% ${y}%`)
  .join(', ')})`;

const RIGHT_CREAM_STRIP_CLIP = `polygon(${OUTER_EDGE.map(([x, y]) => `${x}% ${y}%`).join(', ')}, ${[
  ...OUTER_EDGE,
]
  .reverse()
  .map(([x, y], i) => `${(x + RIGHT_CREAM_WIDTHS[RIGHT_CREAM_WIDTHS.length - 1 - i]).toFixed(2)}% ${y}%`)
  .join(', ')})`;

// 6 small roasted coffee bean fragments bursting outward from the crack
const CRUMBS = [
  { x: -120, y: -70, dx: -195, dy: -118, rot: -58, size: 7.5 },
  { x: -152, y: 18, dx: -240, dy: 34, rot: 46, size: 6 },
  { x: -96, y: 92, dx: -165, dy: 152, rot: -36, size: 8 },
  { x: 124, y: -62, dx: 202, dy: -108, rot: 52, size: 7 },
  { x: 156, y: 26, dx: 248, dy: 44, rot: -42, size: 6 },
  { x: 102, y: 96, dx: 172, dy: 156, rot: 38, size: 8 },
];

function BrandMark() {
  return (
    <div className="flex flex-col items-center gap-1.5 text-[#F1E5D1]">
      <svg
        viewBox="0 0 16 20"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-4"
        aria-hidden="true"
      >
        <path d="M6.5 2h3" />
        <path d="M8 2v2" />
        <path d="M3.2 4.2h9.6l-.7 6.4H3.9l-.7-6.4Z" />
        <path d="M3.9 10.6h8.2l-.6 7H4.5l-.6-7Z" />
        <path d="M3 17.8h10" />
      </svg>
      <div
        className="text-center text-[9.5px] leading-[1.2] font-medium tracking-[0.28em] uppercase"
        style={{ fontFamily: '"Nippo", "IBM Plex Sans", system-ui, sans-serif' }}
      >
        <div>SEMB</div>
        <div className="text-[#F1E5D1]/75">COFFEE</div>
      </div>
    </div>
  );
}

/**
 * Full-screen copy of the loader scene inside each clipped panel.
 * Cream paper strip sits at z-[10]; the bean half sits ABOVE it at z-[20]
 * so the bean half stays crisp and visible beside the torn cream edge.
 */
function LoaderPanel({
  side,
  panelClass,
}: {
  side: 'left' | 'right';
  panelClass: string;
}) {
  const outerClip = side === 'left' ? LEFT_OUTER_CLIP : RIGHT_OUTER_CLIP;
  const creamClip = side === 'left' ? LEFT_CREAM_STRIP_CLIP : RIGHT_CREAM_STRIP_CLIP;

  return (
    <div
      className={`${panelClass} absolute inset-0 will-change-transform`}
      style={{ clipPath: outerClip }}
    >
      {/* Solid deep coffee brown background + soft blurred diagonal shadows */}
      <div className="relative h-full w-full overflow-hidden bg-[#4A1900]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[20%] -left-[15%] h-[140%] w-[38%] rotate-[22deg] bg-[#3A1300]/75 blur-[48px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[20%] left-[44%] h-[140%] w-[24%] rotate-[22deg] bg-[#3A1300]/65 blur-[54px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[20%] -right-[10%] h-[140%] w-[34%] rotate-[22deg] bg-[#3A1300]/80 blur-[52px]"
        />

        {/* Top-center white logo + brand */}
        <div className="pointer-events-none absolute top-[6%] left-1/2 -translate-x-1/2">
          <BrandMark />
        </div>

        {/* Uneven 3–6vw cream (#F1E5D1) torn-paper edge strip moving with panel */}
        <div
          aria-hidden="true"
          className="pl-cream-edge pointer-events-none absolute inset-0 z-[10] bg-[#F1E5D1] will-change-[opacity]"
          style={{ clipPath: creamClip }}
        />

        {/* Half of vertical 3D roasted coffee bean (z-20 above cream edge, clipped by outer panel) */}
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-[20] -translate-x-1/2 -translate-y-1/2">
          <div
            aria-hidden="true"
            className="absolute inset-0 scale-125 rounded-full bg-[#D9622B]/22 blur-[34px]"
          />
          <img
            src={assetUrl('assets/bean.png')}
            alt=""
            width={393}
            height={442}
            className="pl-bean relative block h-[23vh] min-h-[150px] max-h-[280px] w-auto select-none object-contain will-change-transform"
            style={{ filter: 'drop-shadow(0 18px 28px rgba(24, 6, 0, 0.55))' }}
          />
        </div>
      </div>
    </div>
  );
}

export function Preloader() {
  const [mounted, setMounted] = useState(true);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const root = rootRef.current;
    if (!root) {
      document.body.style.overflow = prevOverflow;
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;

    const cleanupInitialBg = () => {
      document.getElementById('pl-initial-bg')?.remove();
      document.documentElement.style.background = '';
      document.body.style.background = '';
    };

    const finish = () => {
      document.body.style.overflow = prevOverflow;
      cleanupInitialBg();
      if (!cancelled) setMounted(false);
    };

    const startAnimation = () => {
      if (cancelled || !rootRef.current) return;

      if (prefersReduced) {
        gsap.to(rootRef.current, {
          opacity: 0,
          duration: 0.45,
          ease: 'power2.out',
          onComplete: finish,
        });
        return;
      }

      const leftPanel = root.querySelector('.pl-left-panel');
      const rightPanel = root.querySelector('.pl-right-panel');
      const creamEdges = root.querySelectorAll('.pl-cream-edge');
      const beans = root.querySelectorAll('.pl-bean');
      const progressFill = root.querySelector('.pl-progress-fill');
      const progressTrack = root.querySelector('.pl-progress-track');
      const crumbEls = root.querySelectorAll('.pl-crumb');

      // Initial states — GPU transform + opacity only
      gsap.set([leftPanel, rightPanel], { x: '0vw', rotation: 0, transformOrigin: '50% 50%' });
      // Cream strips hidden when closed, fade in to form the thin torn crack as halves open
      gsap.set(creamEdges, { opacity: 0 });
      gsap.set(beans, { scale: 1, transformOrigin: '50% 50%' });
      gsap.set(progressFill, { scaleX: 0, transformOrigin: '0% 50%' });
      gsap.set(progressTrack, { opacity: 1 });
      gsap.set(crumbEls, { x: 0, y: 0, opacity: 0, scale: 0.5, rotation: 0 });

      tl = gsap.timeline({ onComplete: finish });

      // 1. 0.0–0.4s: loading line completes left -> right, then fades out
      tl.to(progressFill, { scaleX: 1, duration: 0.38, ease: 'power2.out' }, 0.0)
        .to(progressTrack, { opacity: 0, duration: 0.16, ease: 'power1.out' }, 0.34);

      // 2. 0.4–0.8s: brief hold on the upright bean

      // 3. 0.8–1.1s: cream torn strips emerge as a tight crack between both halves
      tl.to(creamEdges, { opacity: 1, duration: 0.25, ease: 'power2.out' }, 0.8)
        .to(leftPanel, { x: '-0.45vw', duration: 0.3, ease: 'power2.out' }, 0.8)
        .to(rightPanel, { x: '0.45vw', duration: 0.3, ease: 'power2.out' }, 0.8);

      // 4. 1.1–1.4s: open into ~12% gap; 6 bean crumbs burst outward
      tl.to(leftPanel, { x: '-6vw', rotation: -0.7, duration: 0.3, ease: 'power2.out' }, 1.1)
        .to(rightPanel, { x: '6vw', rotation: 0.7, duration: 0.3, ease: 'power2.out' }, 1.1);

      crumbEls.forEach((el, idx) => {
        const c = CRUMBS[idx];
        tl!.to(
          el,
          {
            x: c.x,
            y: c.y,
            opacity: 1,
            scale: 1,
            rotation: c.rot * 0.55,
            duration: 0.3,
            ease: 'power2.out',
          },
          1.1,
        );
      });

      // 5. 1.4–2.3s (0.9s max): slow-motion drift; crumbs float & rotate; bean halves 1 -> 1.15
      tl.to(leftPanel, { x: '-10vw', rotation: -1.2, duration: 0.9, ease: 'none' }, 1.4)
        .to(rightPanel, { x: '10vw', rotation: 1.2, duration: 0.9, ease: 'none' }, 1.4)
        .to(beans, { scale: 1.15, duration: 0.9, ease: 'power1.inOut' }, 1.4);

      crumbEls.forEach((el, idx) => {
        const c = CRUMBS[idx];
        tl!.to(
          el,
          {
            x: c.dx,
            y: c.dy,
            rotation: c.rot,
            scale: 1.15,
            duration: 0.9,
            ease: 'none',
          },
          1.4,
        );
      });

      // 6. 2.3–3.1s (0.8s, power3.in): fast burst — panels fly off, bean halves push to 2.5x
      tl.to(leftPanel, { x: '-108vw', rotation: -2.2, duration: 0.8, ease: 'power3.in' }, 2.3)
        .to(rightPanel, { x: '108vw', rotation: 2.2, duration: 0.8, ease: 'power3.in' }, 2.3)
        .to(beans, { scale: 2.5, duration: 0.8, ease: 'power3.in' }, 2.3)
        .to(crumbEls, { opacity: 0, duration: 0.35, ease: 'power2.in' }, 2.3);
    };

    const beanImg = new Image();
    let started = false;
    const kick = () => {
      if (started || cancelled) return;
      started = true;
      startAnimation();
    };
    beanImg.onload = kick;
    beanImg.onerror = kick;
    beanImg.src = assetUrl('assets/bean.png');
    const safety = window.setTimeout(kick, 1000);

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
      tl?.kill();
      document.body.style.overflow = prevOverflow;
      cleanupInitialBg();
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] h-[100svh] w-screen overflow-hidden"
    >
      <LoaderPanel side="left" panelClass="pl-left-panel" />
      <LoaderPanel side="right" panelClass="pl-right-panel" />

      {/* Thin 2px orange (#D9622B) loading line at ~69% height, ~20% viewport width */}
      <div className="pl-progress-track pointer-events-none absolute top-[69%] left-1/2 z-[30] h-[2px] w-[20vw] min-w-[140px] max-w-[280px] -translate-x-1/2 overflow-hidden rounded-full bg-[#F1E5D1]/16">
        <div className="pl-progress-fill h-full w-full bg-[#D9622B] will-change-transform" />
      </div>

      {/* 6 small roasted coffee bean fragments bursting outward from the crack */}
      {CRUMBS.map((c, idx) => (
        <span
          key={idx}
          className="pl-crumb pointer-events-none absolute top-1/2 left-1/2 z-[30] -translate-x-1/2 -translate-y-1/2 rounded-[2px] bg-[#2C1205] will-change-transform"
          style={{
            width: c.size,
            height: c.size * 0.72,
            boxShadow: 'inset 0 0 0 1px rgba(217, 98, 43, 0.35)',
          }}
        />
      ))}
    </div>
  );
}
