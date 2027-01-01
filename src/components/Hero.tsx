import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '../lib/assetUrl';
import { BrewerScene } from './BrewerScene';

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);

  // Pause WebGL frameloop whenever the hero scrolls out of view.
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.02 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={heroRef}
      aria-label="Semb Kaapi Hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#15100D]"
    >
      {/* z-0: Moody chiaroscuro weathered travertine stone tabletop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center bg-no-repeat brightness-[0.82] contrast-[1.18] saturate-[1.08]"
        style={{
          backgroundImage: `url(${assetUrl('hero-backdrop.jpg')})`,
        }}
      />

      {/* Soft top edge scrim strictly for navbar legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 left-0 z-[1] h-[84px]"
        style={{
          background: 'linear-gradient(to bottom, rgba(16,11,8,0.52), transparent)',
        }}
      />

      {/* Directional warm espresso falloff for crisp bottom copy & chiaroscuro depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            'linear-gradient(to top, rgba(16,11,8,0.72) 0%, rgba(16,11,8,0.18) 38%, transparent 65%), radial-gradient(ellipse at 48% 42%, transparent 38%, rgba(16,11,8,0.42) 100%)',
        }}
      />

      {/* z-10: Single oversized bold script title strictly behind the 3D canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 flex w-full -translate-y-[24px] select-none items-center justify-between px-6 md:px-12 2xl:px-[96px]"
      >
        <h1
          className="flex w-full items-center justify-between whitespace-nowrap font-normal text-[#EDE1CE]"
          style={{
            fontFamily: '"Great Vibes", cursive',
            fontSize: 'clamp(5.5rem, 15.1vw, 18.2rem)',
            lineHeight: 0.85,
            textShadow: '0 6px 26px rgba(10, 7, 5, 0.36)',
          }}
        >
          <span>Semb</span>
          <span
            className="-translate-x-[36px] translate-y-[8px]"
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, transparent 7%, black 10%)',
              maskImage:
                'linear-gradient(to right, transparent 0%, transparent 7%, black 10%)',
            }}
          >
            Kaapi
          </span>
        </h1>
      </div>

      {/* z-20: Live Blender 3D Canvas + z-25 GLSL Coffee Steam */}
      <BrewerScene active={inView} />

      {/* z-30: Bottom two-column floating copy (matching editorial serif weight) */}
      <div
        className="relative z-30 flex w-full items-end justify-between gap-4 px-6 pb-8 text-[#EDE1CE] md:px-12 2xl:px-[96px] 2xl:pb-[56px]"
        style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          textShadow: '0 2px 12px rgba(10, 7, 5, 0.45)',
        }}
      >
        <p className="font-serif text-left text-[17px] leading-[1.28] font-medium md:text-[20px] 2xl:text-[26px]">
          Rich morning decoction
          <br />
          without thin-tin heat loss
        </p>
        <p className="font-serif text-right text-[17px] leading-[1.28] font-medium md:text-[20px] 2xl:text-[26px]">
          1.4 mm spun brass, hand-tinned kalai
          <br />
          10-year weld warranty
        </p>
      </div>
    </section>
  );
}
