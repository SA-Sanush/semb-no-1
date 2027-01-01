import { useEffect, useRef, useState } from 'react';
import { PourSequence } from './PourSequence';

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Chapter 02 → 03 pinned narrative stage on warm parchment-cream canvas (#EFE8DA → #E8DEC9).
 * Hosts the transparent Mantaflow PourSequence cleanly behind the front rim of the story frame
 * with zero unpinned bleed into the ₹2,390 product card below.
 */
export function BrewStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let ticking = false;

    const update = () => {
      const el = sectionRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight);
        const raw = clamp01(-rect.top / scrollable);
        progressRef.current = raw;
        setProgress(raw);
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Chapter transitions: LET IT BLOOM (0.0 → 0.46) → MORNING DECOCTION (0.46 → 1.0)
  const bloomOpacity = 1 - smoothstep(0.38, 0.48, progress);
  const decoctionOpacity = smoothstep(0.46, 0.56, progress);
  const pourBar = clamp01((progress - 0.45) / 0.40);

  return (
    <section
      ref={sectionRef}
      id="brew-story"
      aria-label="Brewing Story: Let It Bloom to Morning Decoction"
      className="relative z-10 min-h-[260vh] w-full overflow-x-clip overflow-y-clip"
      style={{
        background: 'linear-gradient(180deg, #EFE8DA 0%, #E8DEC9 100%)',
        color: '#1C140E',
      }}
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center overflow-hidden px-6 md:px-12 2xl:px-[96px]">
        <div className="relative grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left narrative column: Chapter 02 → 03 */}
          <div className="relative z-20 lg:col-span-5">
            <div className="relative min-h-[210px]">
              {/* Chapter 02: LET IT BLOOM */}
              <div
                style={{
                  opacity: bloomOpacity,
                  transform: `translate3d(0, ${(1 - bloomOpacity) * -14}px, 0)`,
                }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <p className="num-code text-[12px] tracking-[0.18em] text-[#7A5B2B] uppercase">
                  Let It Bloom
                </p>
                <h2
                  className="mt-3 text-[34px] leading-[1.08] font-normal tracking-[-0.02em] text-[#1C140E] md:text-[44px] 2xl:text-[50px]"
                  style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                >
                  Rest hot water over fresh filter grind
                </h2>
                <p className="mt-4 max-w-[38ch] text-[15px] leading-[1.6] text-[#4F4236]">
                  At 92°C, thick 1.4 mm brass holds temperature steady as the
                  upper bed swells and releases trapped aromatics before the
                  first drop falls.
                </p>
              </div>

              {/* Chapter 03: MORNING DECOCTION */}
              <div
                style={{
                  opacity: decoctionOpacity,
                  transform: `translate3d(0, ${(1 - decoctionOpacity) * 14}px, 0)`,
                }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <p className="num-code text-[12px] tracking-[0.18em] text-[#7A5B2B] uppercase">
                  Morning Decoction
                </p>
                <h2
                  className="mt-3 text-[34px] leading-[1.08] font-normal tracking-[-0.02em] text-[#1C140E] md:text-[44px] 2xl:text-[50px]"
                  style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                >
                  Gravity pulls thick decoction straight down
                </h2>
                <p className="mt-4 max-w-[38ch] text-[15px] leading-[1.6] text-[#4F4236]">
                  The calibrated 0.8 mm grid filters sediment while keeping
                  body, oil, and crema intact from the final drip into hot milk.
                </p>
              </div>
            </div>
          </div>

          {/* Center-right stage: Blender Mantaflow transparent pour canvas (z-10) */}
          <div className="relative flex h-[62vh] items-center justify-center lg:col-span-7 lg:h-[78vh]">
            <PourSequence
              progressRef={progressRef}
              className="relative z-10 h-full w-full max-w-[680px]"
            />
          </div>
        </div>

        {/* Subtle bottom-left brew progress hairline */}
        <div className="pointer-events-none absolute right-6 bottom-8 left-6 z-20 flex max-w-[280px] items-center gap-3 md:left-12 2xl:bottom-[48px] 2xl:left-[96px]">
          <div className="h-px flex-1 overflow-hidden bg-[#1C140E]/15">
            <div
              className="h-full origin-left bg-[#7A5B2B]"
              style={{ transform: `scaleX(${pourBar})` }}
            />
          </div>
          <span className="num-code text-[12px] text-[#4F4236]">
            {Math.round(pourBar * 100)}%
          </span>
        </div>
      </div>
    </section>
  );
}
