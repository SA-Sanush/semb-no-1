function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

interface BrewStoryProps {
  progress: number;
  progressRef?: React.MutableRefObject<number>;
}

/**
 * Chapter 02 → 03 pinned narrative stage on warm parchment-cream canvas (#EFE8DA → #E8DEC9).
 * The persistent 3D brass brewer re-assembles directly above a continuous 3D glossy espresso
 * stream (rendered inside BrewerScene in shared world space for zero scroll-pin drift) that
 * fills the tumbler smoothly before clearing cleanly ahead of #buy-box.
 */
export function BrewStory({ progress }: BrewStoryProps) {
  // Bring MORNING DECOCTION in immediately as brewer finishes closing (100% readable before pour at 0.40)
  const bloomOpacity = 1 - smoothstep(0.0, 0.08, progress);
  const decoctionOpacity = smoothstep(0.02, 0.14, progress);
  const pourBar = clamp01((progress - 0.35) / 0.52);

  return (
    <section
      id="brew-story"
      aria-label="Brewing Story: Let It Bloom to Morning Decoction"
      className="relative z-10 min-h-[100svh] w-full overflow-x-clip overflow-y-clip pb-0"
      style={{
        background: 'linear-gradient(180deg, #EFE8DA 0%, #E8DEC9 100%)',
        color: '#1C140E',
        fontFamily: '"Nippo", "IBM Plex Sans", system-ui, sans-serif',
      }}
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center overflow-hidden px-6 md:px-12 2xl:px-[96px]">
        <div className="relative grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left narrative column: Chapter 02 → 03 */}
          <div className="relative z-20 lg:col-span-5">
            <div className="relative min-h-[240px]">
              {/* Chapter 02: LET IT BLOOM */}
              <div
                style={{
                  opacity: bloomOpacity,
                  transform: `translate3d(0, ${(1 - bloomOpacity) * -14}px, 0)`,
                }}
                className="absolute inset-0 flex flex-col justify-center"
              >
                <p className="text-[12px] font-medium tracking-[0.18em] text-[#7A5B2B] uppercase">
                  Let It Bloom
                </p>
                <h2 className="mt-3 text-[34px] leading-[1.08] font-medium tracking-[-0.02em] text-[#1C140E] md:text-[44px] 2xl:text-[52px]">
                  Rest hot water over fresh filter grind
                </h2>
                <p className="mt-4 max-w-[40ch] text-[16px] leading-[1.55] text-[#4F4236]">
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
                <p className="text-[12px] font-medium tracking-[0.18em] text-[#7A5B2B] uppercase">
                  Morning Decoction
                </p>
                <h2 className="mt-3 text-[34px] leading-[1.08] font-medium tracking-[-0.02em] text-[#1C140E] md:text-[44px] 2xl:text-[52px]">
                  Gravity pulls thick decoction straight down
                </h2>
                <p className="mt-4 max-w-[40ch] text-[16px] leading-[1.55] text-[#4F4236]">
                  The calibrated 0.8 mm grid filters sediment while keeping
                  body, oil, and crema intact from the final drip into hot milk.
                </p>
              </div>
            </div>
          </div>

          {/* Right focal stage: live 3D re-assembled brass brewer sits above this clipped stream */}
          <div className="relative hidden h-[78vh] lg:col-span-7 lg:block" />
        </div>

        {/* Subtle bottom-left brew progress hairline */}
        <div className="pointer-events-none absolute right-6 bottom-8 left-6 z-20 flex max-w-[280px] items-center gap-3 md:left-12 2xl:bottom-[48px] 2xl:left-[96px]">
          <div className="h-px flex-1 overflow-hidden bg-[#1C140E]/15">
            <div
              className="h-full origin-left bg-[#7A5B2B]"
              style={{ transform: `scaleX(${pourBar})` }}
            />
          </div>
          <span className="num-price text-[12px] text-[#4F4236]">
            {Math.round(pourBar * 100)}%
          </span>
        </div>
      </div>
    </section>
  );
}
