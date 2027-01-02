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
  overlayOpacity?: number;
}

/**
 * Chapter 02 → 03 stage on the dark espresso limewash & travertine studio backdrop.
 * The background image, left copy, and progress hairline stay viewport-locked (fixed)
 * in sync with the persistent 3D brewer + seated Davara/Tumbler, clearing cleanly
 * before #buy-box enters.
 */
export function BrewStory({ progress, overlayOpacity = 1 }: BrewStoryProps) {
  const bgOpacity = smoothstep(0.02, 0.16, progress) * overlayOpacity;
  const decoctionOpacity = smoothstep(0.06, 0.20, progress) * overlayOpacity;
  const pourBar = clamp01((progress - 0.35) / 0.52);

  return (
    <section
      id="brew-story"
      aria-label="Brewing Story: Morning Decoction"
      className="relative z-10 -mt-px h-[100svh] w-full overflow-x-clip bg-[#1D1510] pb-0"
      style={{
        color: '#F5EFE4',
        fontFamily: '"Nippo", "IBM Plex Sans", system-ui, sans-serif',
      }}
    >
      {/* Full-bleed dark espresso limewash & travertine studio background behind the 3D canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden bg-[#1D1510]"
        style={{
          opacity: bgOpacity,
          visibility: bgOpacity > 0.01 ? 'visible' : 'hidden',
        }}
      >
        <img
          src={assetUrl('assets/how-it-works-bg.webp')}
          alt=""
          width={1024}
          height={576}
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover object-center"
        />
        {/* Subtle left-edge vignette for crisp typography contrast over the limewash wall */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(20, 14, 10, 0.52) 0%, rgba(20, 14, 10, 0.18) 42%, rgba(20, 14, 10, 0.0) 68%)',
          }}
        />
      </div>

      {/* Viewport-locked left copy synced 1:1 with the fixed 3D brewer & seated tumbler */}
      <div
        className="pointer-events-none fixed inset-0 z-20 flex items-center px-6 md:px-12 2xl:px-[96px]"
        style={{
          opacity: decoctionOpacity,
          visibility: decoctionOpacity > 0.01 ? 'visible' : 'hidden',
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

        {/* Subtle bottom-left brew progress hairline */}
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
    </section>
  );
}
