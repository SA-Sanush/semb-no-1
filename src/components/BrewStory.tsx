function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

interface BrewStoryProps {
  progress: number;
  overlayOpacity?: number;
}

/**
 * Chapter 02 → 03 stage on warm parchment-cream canvas (#EFE8DA → #E8DEC9).
 * The left copy & progress hairline stay viewport-locked (fixed) in sync with the
 * persistent 3D brewer + stream, eliminating bottom-corner drift and blank gaps.
 */
export function BrewStory({ progress, overlayOpacity = 1 }: BrewStoryProps) {
  const decoctionOpacity = smoothstep(0.06, 0.20, progress) * overlayOpacity;
  const pourBar = clamp01((progress - 0.35) / 0.52);

  return (
    <section
      id="brew-story"
      aria-label="Brewing Story: Morning Decoction"
      className="relative z-10 -mt-px h-[100svh] w-full overflow-x-clip pb-0"
      style={{
        background: 'linear-gradient(180deg, #EDE8DF 0%, #EFE8DA 28%, #E8DEC9 100%)',
        color: '#1C140E',
        fontFamily: '"Nippo", "IBM Plex Sans", system-ui, sans-serif',
      }}
    >
      {/* Viewport-locked left copy synced 1:1 with the fixed 3D brewer & tumbler */}
      <div
        className="pointer-events-none fixed inset-0 z-20 flex items-center px-6 md:px-12 2xl:px-[96px]"
        style={{
          opacity: decoctionOpacity,
          visibility: decoctionOpacity > 0.01 ? 'visible' : 'hidden',
        }}
      >
        <div className="max-w-[500px]">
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

        {/* Subtle bottom-left brew progress hairline */}
        <div className="absolute right-6 bottom-8 left-6 flex max-w-[280px] items-center gap-3 md:left-12 2xl:bottom-[48px] 2xl:left-[96px]">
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
