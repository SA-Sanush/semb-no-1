import { assetUrl } from '../lib/assetUrl';

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

interface BrewStoryProps {
  progress: number;
  pourProgress: number;
  overlayOpacity?: number;
}

/**
 * Chapter 02 → 03 stage with a 260vh sticky scroll runway so the viewport stays pinned
 * on the travertine plinth while the brewer settles, pours the full decoction stream,
 * and fills the Tumbler to 100% before unpinning smoothly into #buy-box.
 */
export function BrewStory({
  progress,
  pourProgress,
  overlayOpacity = 1,
}: BrewStoryProps) {
  const decoctionOpacity = smoothstep(0.04, 0.16, progress) * overlayOpacity;
  const pourBar = clamp01(pourProgress);

  return (
    <section
      id="brew-story"
      aria-label="Brewing Story: Morning Decoction"
      className="relative z-10 -mt-px h-[260vh] w-full overflow-x-clip bg-[#1D1510] pb-0"
      style={{
        color: '#F5EFE4',
        fontFamily: '"Nippo", "IBM Plex Sans", system-ui, sans-serif',
      }}
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center overflow-hidden bg-[#1D1510]">
        {/* Normal-flow dark espresso limewash & travertine studio background scrolls up physically */}
        <img
          src={assetUrl('assets/how-it-works-bg.webp')}
          alt=""
          width={1344}
          height={756}
          loading="eager"
          decoding="async"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Subtle left-edge vignette for crisp typography contrast over the limewash wall */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(20, 14, 10, 0.52) 0%, rgba(20, 14, 10, 0.18) 42%, rgba(20, 14, 10, 0.0) 68%)',
          }}
        />

        {/* Left copy & progress hairline pinned inside the sticky stage */}
        <div
          className="pointer-events-none relative z-20 flex h-full w-full items-center px-6 md:px-12 2xl:px-[96px]"
          style={{
            opacity: decoctionOpacity,
          }}
        >
          <div className="max-w-[500px]">
            <p className="text-[12px] font-medium tracking-[0.18em] text-[#C8B598] uppercase">
              Morning Decoction
            </p>
            <h2 className="mt-3 text-[34px] leading-[1.08] font-medium tracking-[-0.02em] text-[#F5EFE4] md:text-[44px] 2xl:text-[52px]">
              Gravity pulls thick decoction straight down
            </h2>
            <p className="mt-4 max-w-[40ch] text-[16px] leading-[1.55] text-[#D8CEC0]/80">
              The calibrated 0.8 mm grid filters sediment while keeping
              body, oil, and crema intact from the final drip into hot milk.
            </p>
          </div>

          {/* Subtle bottom-left brew progress hairline synced to the 0 → 100% pour */}
          <div className="absolute right-6 bottom-8 left-6 flex max-w-[280px] items-center gap-3 md:left-12 2xl:bottom-[48px] 2xl:left-[96px]">
            <div className="h-px flex-1 overflow-hidden bg-[#D8CEC0]/22">
              <div
                className="h-full origin-left bg-[#C8B598]"
                style={{ transform: `scaleX(${pourBar})` }}
              />
            </div>
            <span className="num-price text-[12px] text-[#D8CEC0]/80">
              {Math.round(pourBar * 100)}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
