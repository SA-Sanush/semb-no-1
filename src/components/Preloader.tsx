import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { assetUrl } from '../lib/assetUrl';

/**
 * Exact 42-point tear edge provided as [xOffsetFromCenterVw, yPct].
 * Joined with straight lines — zero random noise, zero mirroring.
 */
const TEAR_OFFSETS: Array<[number, number]> = [
  [-0.5, 0], [0.1, 2], [0.9, 4], [1.8, 6], [2.1, 9], [1.5, 11],
  [0.4, 13], [0.1, 15], [0.3, 18], [-1, 21], [-2.2, 23], [-1.9, 25],
  [-1.6, 28], [-1.7, 30], [-1.2, 32], [-1.3, 35], [-0.8, 37], [-0.5, 40],
  [-0.7, 43], [0, 45], [0.5, 47], [1.2, 50], [1, 53], [1.3, 55],
  [0.7, 58], [0.6, 61], [0.8, 63], [0.1, 66], [-0.2, 69], [-1.4, 72],
  [-1.2, 74], [-2, 77], [-2.3, 80], [-2.1, 83], [-1.6, 85], [-0.4, 87],
  [0.8, 89], [1.9, 92], [2.4, 94], [2, 96], [1.1, 98], [0.5, 100],
];

const OUTER_EDGE: Array<[number, number]> = TEAR_OFFSETS.map(([dx, y]) => [50 + dx, y]);

// Gentle 2.5–4vw cream strip widths per vertex (widening & narrowing smoothly)
const LEFT_CREAM_W: number[] = TEAR_OFFSETS.map(
  ([, y]) => 3.25 + 0.72 * Math.sin((y / 100) * Math.PI * 3.1 + 0.4),
);
const RIGHT_CREAM_W: number[] = TEAR_OFFSETS.map(
  ([, y]) => 3.25 + 0.72 * Math.cos((y / 100) * Math.PI * 2.7 + 0.9),
);

const LEFT_OUTER_CLIP = `polygon(0% 0%, ${OUTER_EDGE.map(([x, y]) => `${x}% ${y}%`).join(', ')}, 0% 100%)`;
const RIGHT_OUTER_CLIP = `polygon(100% 0%, ${OUTER_EDGE.map(([x, y]) => `${x}% ${y}%`).join(', ')}, 100% 100%)`;

const LEFT_CREAM_STRIP_CLIP = `polygon(${OUTER_EDGE.map(([x, y]) => `${x}% ${y}%`).join(', ')}, ${[
  ...OUTER_EDGE,
]
  .reverse()
  .map(([x, y], i) => `${(x - LEFT_CREAM_W[LEFT_CREAM_W.length - 1 - i]).toFixed(2)}% ${y}%`)
  .join(', ')})`;

const RIGHT_CREAM_STRIP_CLIP = `polygon(${OUTER_EDGE.map(([x, y]) => `${x}% ${y}%`).join(', ')}, ${[
  ...OUTER_EDGE,
]
  .reverse()
  .map(([x, y], i) => `${(x + RIGHT_CREAM_W[RIGHT_CREAM_W.length - 1 - i]).toFixed(2)}% ${y}%`)
  .join(', ')})`;

// 6 irregular jagged roasted bean pieces (14–28px), each with a distinct non-hexagonal shape
const CRUMBS = [
  {
    x: '-9.5vw', y: '-9vh', dx: '-14.5vw', dy: '-14vh', rot: -68, size: 22,
    poly: 'polygon(6% 18%, 34% 2%, 58% 14%, 92% 4%, 100% 38%, 74% 66%, 86% 96%, 40% 88%, 12% 98%, 0% 54%)',
  },
  {
    x: '-12.5vw', y: '3vh', dx: '-17.5vw', dy: '6vh', rot: 54, size: 16,
    poly: 'polygon(14% 0%, 48% 12%, 88% 2%, 100% 48%, 78% 82%, 44% 100%, 8% 76%, 2% 30%)',
  },
  {
    x: '-8.2vw', y: '12vh', dx: '-12.8vw', dy: '18vh', rot: -42, size: 26,
    poly: 'polygon(0% 28%, 28% 4%, 62% 0%, 96% 24%, 84% 58%, 100% 84%, 56% 100%, 22% 86%, 4% 62%)',
  },
  {
    x: '9.8vw', y: '-8vh', dx: '15.2vw', dy: '-13vh', rot: 62, size: 20,
    poly: 'polygon(12% 6%, 54% 0%, 98% 22%, 82% 52%, 94% 88%, 48% 100%, 16% 78%, 0% 44%)',
  },
  {
    x: '13.2vw', y: '4vh', dx: '18vw', dy: '7vh', rot: -52, size: 14,
    poly: 'polygon(20% 0%, 74% 8%, 100% 42%, 80% 94%, 38% 84%, 6% 100%, 0% 48%)',
  },
  {
    x: '8.6vw', y: '13vh', dx: '13.6vw', dy: '19vh', rot: 46, size: 28,
    poly: 'polygon(4% 14%, 40% 0%, 76% 18%, 100% 8%, 92% 64%, 66% 100%, 28% 88%, 2% 66%, 10% 38%)',
  },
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
 * Cream strip starts at opacity: 0 right in inline CSS (zero flash at start).
 * Half bean is clipped directly on the <img> element and sits at z-[20] ABOVE the cream strip.
 */
function LoaderPanel({
  side,
  panelClass,
}: {
  side: 'left' | 'right';
  panelClass: string;
}) {
  const isLeft = side === 'left';
  const outerClip = isLeft ? LEFT_OUTER_CLIP : RIGHT_OUTER_CLIP;
  const creamClip = isLeft ? LEFT_CREAM_STRIP_CLIP : RIGHT_CREAM_STRIP_CLIP;

  return (
    <div
      className={`${panelClass} absolute inset-0 will-change-transform`}
      style={{ clipPath: outerClip }}
    >
      <div className="relative h-full w-full overflow-hidden bg-[#4A1900]">
        {/* Soft blurred diagonal shadows (#3A1300) */}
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

        {/* Cream (#F1E5D1) torn-paper strip — strictly opacity:0 in initial CSS to prevent start flash */}
        <div
          aria-hidden="true"
          className="pl-cream-edge pointer-events-none absolute inset-0 z-[10] bg-[#F1E5D1] will-change-[opacity]"
          style={{ clipPath: creamClip, opacity: 0 }}
        />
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
      const beanHalves = root.querySelectorAll('.bean-half');
      const beanLeft = root.querySelector('.bean-left');
      const beanRight = root.querySelector('.bean-right');
      const progressFill = root.querySelector('.pl-progress-fill');
      const progressTrack = root.querySelector('.pl-progress-track');
      const crumbEls = root.querySelectorAll('.pl-crumb');

      // Initial GPU-only states
      gsap.set([leftPanel, rightPanel], { x: '0vw', rotation: 0, transformOrigin: '50% 50%' });
      gsap.set(creamEdges, { opacity: 0 });
      gsap.set(beanHalves, { xPercent: -50, yPercent: -50, x: '0vw', scale: 1, rotation: 0, transformOrigin: '50% 50%' });
      gsap.set(progressFill, { scaleX: 0, transformOrigin: '0% 50%' });
      gsap.set(progressTrack, { opacity: 1 });
      gsap.set(crumbEls, { x: 0, y: 0, opacity: 0, scale: 0.5, rotation: 0 });

      tl = gsap.timeline({ onComplete: finish });

      // 1. 0.0–0.4s: loading line completes left -> right, fades out
      tl.to(progressFill, { scaleX: 1, duration: 0.38, ease: 'power2.out' }, 0.0)
        .to(progressTrack, { opacity: 0, duration: 0.16, ease: 'power1.out' }, 0.34);

      // 2. 0.4–0.8s: hold on the whole bean

      // 3. 0.8–1.1s: cream torn strips fade in only when the crack starts
      tl.to(creamEdges, { opacity: 1, duration: 0.25, ease: 'power2.out' }, 0.8)
        .to([leftPanel, beanLeft], { x: '-0.45vw', duration: 0.3, ease: 'power2.out' }, 0.8)
        .to([rightPanel, beanRight], { x: '0.45vw', duration: 0.3, ease: 'power2.out' }, 0.8);

      // 4. 1.1–1.4s: open to ~12% gap; 6 irregular bean fragments burst 8–18vw outward
      tl.to(leftPanel, { x: '-6vw', rotation: -0.7, duration: 0.3, ease: 'power2.out' }, 1.1)
        .to(rightPanel, { x: '6vw', rotation: 0.7, duration: 0.3, ease: 'power2.out' }, 1.1)
        .to(beanLeft, { x: '-6vw', rotation: -0.7, duration: 0.3, ease: 'power2.out' }, 1.1)
        .to(beanRight, { x: '6vw', rotation: 0.7, duration: 0.3, ease: 'power2.out' }, 1.1);

      crumbEls.forEach((el, idx) => {
        const c = CRUMBS[idx];
        tl!.to(
          el,
          {
            x: c.x,
            y: c.y,
            opacity: 1,
            scale: 1,
            rotation: c.rot * 0.5,
            duration: 0.3,
            ease: 'power2.out',
          },
          1.1,
        );
      });

      // 5. 1.4–2.3s (0.9s): slow-motion drift; crumbs float & rotate; bean halves 1 -> 1.15
      tl.to(leftPanel, { x: '-10vw', rotation: -1.2, duration: 0.9, ease: 'none' }, 1.4)
        .to(rightPanel, { x: '10vw', rotation: 1.2, duration: 0.9, ease: 'none' }, 1.4)
        .to(beanLeft, { x: '-10vw', rotation: -1.2, scale: 1.15, duration: 0.9, ease: 'none' }, 1.4)
        .to(beanRight, { x: '10vw', rotation: 1.2, scale: 1.15, duration: 0.9, ease: 'none' }, 1.4);

      crumbEls.forEach((el, idx) => {
        const c = CRUMBS[idx];
        tl!.to(
          el,
          {
            x: c.dx,
            y: c.dy,
            rotation: c.rot,
            scale: 1.12,
            duration: 0.9,
            ease: 'none',
          },
          1.4,
        );
      });

      // 6. 2.3–3.1s (0.8s, power3.in): fast burst — panels leave & bean halves scale to 2.5x
      tl.to(leftPanel, { x: '-108vw', rotation: -2.2, duration: 0.8, ease: 'power3.in' }, 2.3)
        .to(rightPanel, { x: '108vw', rotation: 2.2, duration: 0.8, ease: 'power3.in' }, 2.3)
        .to(beanLeft, { x: '-108vw', rotation: -2.2, scale: 2.5, duration: 0.8, ease: 'power3.in' }, 2.3)
        .to(beanRight, { x: '108vw', rotation: 2.2, scale: 2.5, duration: 0.8, ease: 'power3.in' }, 2.3)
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

      {/* Direct-child half beans at z-[50] — clipped strictly to left/right halves */}
      <img
        className="bean-half bean-left pointer-events-none select-none will-change-transform"
        src={assetUrl('assets/bean.png')}
        alt=""
        width={226}
        height={328}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          height: '23vh',
          width: 'auto',
          maxWidth: 'none',
          zIndex: 50,
          clipPath: 'inset(0 50% 0 0)',
          filter: 'drop-shadow(0 18px 28px rgba(24, 6, 0, 0.55))',
        }}
      />
      <img
        className="bean-half bean-right pointer-events-none select-none will-change-transform"
        src={assetUrl('assets/bean.png')}
        alt=""
        width={226}
        height={328}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          height: '23vh',
          width: 'auto',
          maxWidth: 'none',
          zIndex: 50,
          clipPath: 'inset(0 0 0 50%)',
          filter: 'drop-shadow(0 18px 28px rgba(24, 6, 0, 0.55))',
        }}
      />

      {/* Thin 2px orange (#D9622B) loading line at ~69% height, ~20% viewport width */}
      <div className="pl-progress-track pointer-events-none absolute top-[69%] left-1/2 z-[60] h-[2px] w-[20vw] min-w-[140px] max-w-[280px] -translate-x-1/2 overflow-hidden rounded-full bg-[#F1E5D1]/16">
        <div className="pl-progress-fill h-full w-full bg-[#D9622B] will-change-transform" />
      </div>

      {/* 6 irregular non-hexagonal roasted bean pieces (14–28px) */}
      {CRUMBS.map((c, idx) => (
        <span
          key={idx}
          className="pl-crumb pointer-events-none absolute top-1/2 left-1/2 z-[60] -translate-x-1/2 -translate-y-1/2 will-change-transform"
          style={{
            width: c.size,
            height: Math.round(c.size * 0.78),
            clipPath: c.poly,
            opacity: 0,
            background: 'linear-gradient(135deg, #8A4A2A 0%, #2E1206 100%)',
          }}
        />
      ))}
    </div>
  );
}
