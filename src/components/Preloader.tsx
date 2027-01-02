import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { assetUrl } from '../lib/assetUrl';

/**
 * Shared 36-point irregular organic vertical tear edge (x around 50%, y: 0%..100%).
 * Both full-copy panels use this exact polygon so they lock together with 0px gap
 * when closed and split the background, logo, and coffee bean identically.
 */
const TEAR_POINTS: Array<[number, number]> = [
  [50.0, 0.0], [49.4, 2.8], [50.7, 5.5], [48.8, 8.2], [51.3, 11.4], [49.1, 14.0],
  [50.5, 16.8], [48.2, 19.6], [51.1, 22.8], [49.6, 25.4], [51.8, 28.6], [48.7, 31.2],
  [50.4, 34.4], [47.9, 37.5], [51.2, 40.2], [49.3, 43.0], [50.9, 46.1], [48.6, 49.0],
  [50.6, 51.8], [48.3, 54.6], [51.4, 57.5], [49.2, 60.3], [51.9, 63.4], [48.8, 66.2],
  [50.3, 69.0], [48.1, 72.1], [51.1, 75.0], [49.5, 77.8], [51.6, 80.6], [48.6, 83.4],
  [50.8, 86.2], [49.0, 89.1], [51.2, 92.0], [48.9, 94.8], [50.4, 97.4], [50.0, 100.0],
];

const LEFT_CLIP = `polygon(0% 0%, ${TEAR_POINTS.map(([x, y]) => `${x}% ${y}%`).join(', ')}, 0% 100%)`;
const RIGHT_CLIP = `polygon(100% 0%, ${TEAR_POINTS.map(([x, y]) => `${x}% ${y}%`).join(', ')}, 100% 100%)`;

const CRACK_SVG_D = TEAR_POINTS.map(
  ([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x * 10} ${y * 10}`,
).join(' ');

const CRUMBS = [
  { x: -115, y: -74, dx: -170, dy: -112, rot: -55, size: 7 },
  { x: -146, y: 12, dx: -225, dy: 28, rot: 42, size: 5.5 },
  { x: -94, y: 88, dx: -152, dy: 138, rot: -34, size: 8 },
  { x: -128, y: -16, dx: -195, dy: -22, rot: 74, size: 4.5 },
  { x: 118, y: -64, dx: 182, dy: -102, rot: 48, size: 7.5 },
  { x: 152, y: 24, dx: 232, dy: 42, rot: -44, size: 5.5 },
  { x: 102, y: 94, dx: 162, dy: 146, rot: 36, size: 7 },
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
 * Full-screen copy of the loader scene rendered inside BOTH left and right panels
 * so clipping along the shared irregular polygon splits bg, diagonal shadows, logo, and bean cleanly.
 */
function LoaderSceneContent({ beanClass }: { beanClass: string }) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#4A1900]">
      {/* Soft blurred diagonal shadow bands (#3A1300) */}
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

      {/* Top-center small white logo + 2-line brand label (~6% from top) */}
      <div className="pointer-events-none absolute top-[6%] left-1/2 -translate-x-1/2">
        <BrandMark />
      </div>

      {/* Centered upright glossy roasted coffee bean with faint warm orange glow */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <div
          aria-hidden="true"
          className="absolute inset-0 scale-125 rounded-full bg-[#D9622B]/22 blur-[34px]"
        />
        <img
          src={assetUrl('assets/bean.png')}
          alt=""
          width={393}
          height={442}
          className={`${beanClass} relative block h-[clamp(150px,23vh,260px)] w-auto select-none object-contain will-change-transform`}
          style={{ filter: 'drop-shadow(0 18px 28px rgba(24, 6, 0, 0.55))' }}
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

    const finish = () => {
      document.body.style.overflow = prevOverflow;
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
      const beans = root.querySelectorAll('.pl-bean');
      const progressFill = root.querySelector('.pl-progress-fill');
      const progressTrack = root.querySelector('.pl-progress-track');
      const crackWrap = root.querySelector('.pl-crack-wrap');
      const crumbEls = root.querySelectorAll('.pl-crumb');

      // Ensure crisp initial states (GPU transform + opacity only)
      gsap.set([leftPanel, rightPanel], { x: '0vw', rotation: 0, transformOrigin: '50% 50%' });
      gsap.set(beans, { scale: 1, transformOrigin: '50% 50%' });
      gsap.set(progressFill, { scaleX: 0, transformOrigin: '0% 50%' });
      gsap.set(progressTrack, { opacity: 1 });
      gsap.set(crackWrap, { scaleY: 0, opacity: 0, transformOrigin: '50% 0%' });
      gsap.set(crumbEls, { x: 0, y: 0, opacity: 0, scale: 0.5, rotation: 0 });

      tl = gsap.timeline({ onComplete: finish });

      // 1. 0.0–0.4s: loading line completes left -> right, then fades out
      tl.to(progressFill, { scaleX: 1, duration: 0.38, ease: 'power2.out' }, 0.0)
        .to(progressTrack, { opacity: 0, duration: 0.16, ease: 'power1.out' }, 0.34);

      // 2. 0.4–0.8s: calm hold on the bean

      // 3. 0.8–1.1s: jagged hand-torn cream (#F1E5D1) crack draws top -> bottom
      tl.set(crackWrap, { opacity: 1 }, 0.8)
        .to(crackWrap, { scaleY: 1, duration: 0.3, ease: 'power2.inOut' }, 0.8);

      // 4. 1.1–1.4s: crack opens into ~12% gap; 7 crumbs burst outward
      tl.to(crackWrap, { opacity: 0, duration: 0.12, ease: 'power1.out' }, 1.1)
        .to(leftPanel, { x: '-6vw', rotation: -0.7, duration: 0.3, ease: 'power2.out' }, 1.1)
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
            rotation: c.rot * 0.6,
            duration: 0.3,
            ease: 'power2.out',
          },
          1.1,
        );
      });

      // 5. 1.4–2.3s: slow-motion drift; crumbs float & rotate; bean halves scale 1 -> 1.15
      tl.to(leftPanel, { x: '-9vw', rotation: -1.1, duration: 0.9, ease: 'none' }, 1.4)
        .to(rightPanel, { x: '9vw', rotation: 1.1, duration: 0.9, ease: 'none' }, 1.4)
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

      // 6. 2.3–3.1s: fast burst power3.in — panels fly off edges, beans push to 2.5x
      tl.to(leftPanel, { x: '-105vw', rotation: -2, duration: 0.8, ease: 'power3.in' }, 2.3)
        .to(rightPanel, { x: '105vw', rotation: 2, duration: 0.8, ease: 'power3.in' }, 2.3)
        .to(beans, { scale: 2.5, duration: 0.8, ease: 'power3.in' }, 2.3)
        .to(crumbEls, { opacity: 0, duration: 0.35, ease: 'power2.in' }, 2.3);
    };

    // Preload transparent bean.png (with quick safety fallback) before starting timeline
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
    const safety = window.setTimeout(kick, 1200);

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
      tl?.kill();
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9999] h-[100svh] w-screen overflow-hidden"
    >
      {/* LEFT full-copy panel clipped to shared irregular 36-point edge */}
      <div
        className="pl-left-panel absolute inset-0 will-change-transform"
        style={{ clipPath: LEFT_CLIP }}
      >
        <LoaderSceneContent beanClass="pl-bean" />
      </div>

      {/* RIGHT full-copy panel clipped to shared irregular 36-point edge */}
      <div
        className="pl-right-panel absolute inset-0 will-change-transform"
        style={{ clipPath: RIGHT_CLIP }}
      >
        <LoaderSceneContent beanClass="pl-bean" />
      </div>

      {/* Thin 2px orange (#D9622B) loading line at ~69% height, ~20% viewport width */}
      <div className="pl-progress-track pointer-events-none absolute top-[69%] left-1/2 h-[2px] w-[20vw] min-w-[140px] max-w-[280px] -translate-x-1/2 overflow-hidden rounded-full bg-[#F1E5D1]/16">
        <div className="pl-progress-fill h-full w-full bg-[#D9622B] will-change-transform" />
      </div>

      {/* Jagged hand-torn cream (#F1E5D1) crack drawing top -> bottom through bean crease */}
      <div className="pl-crack-wrap pointer-events-none absolute inset-0 will-change-transform">
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="h-full w-full">
          <path
            d={CRACK_SVG_D}
            fill="none"
            stroke="#F1E5D1"
            strokeWidth="5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* 7 small roasted coffee bean crumbs bursting outward on split */}
      {CRUMBS.map((c, idx) => (
        <span
          key={idx}
          className="pl-crumb pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[2px] bg-[#2C1205] will-change-transform"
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
