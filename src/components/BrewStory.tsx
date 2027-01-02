import { Clock, Droplet, Gauge } from 'lucide-react';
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
 * Chapter 02 → 03 stage with a crisp 150vh sticky scroll runway so the pour feels alive,
 * brisk, and continuous with zero stalled "locked screen" zone before #buy-box enters.
 */
export function BrewStory({ progress, overlayOpacity = 1 }: BrewStoryProps) {
  const decoctionOpacity = smoothstep(0.04, 0.16, progress) * overlayOpacity;
  const bgParallaxY = (progress - 0.5) * -14;

  return (
    <section
      id="brew-story"
      aria-label="Brewing Story: Morning Decoction"
      className="relative z-10 -mt-px h-[150vh] w-full overflow-x-clip bg-[#1D1510] pb-0"
      style={{
        color: '#F5EFE4',
        fontFamily: '"Nippo", "IBM Plex Sans", system-ui, sans-serif',
      }}
    >
      <div className="sticky top-0 flex h-[100svh] w-full items-center overflow-hidden bg-[#1D1510]">
        {/* Normal-flow dark espresso limewash & travertine studio background with subtle scroll micro-parallax */}
        <img
          src={assetUrl('assets/how-it-works-bg.webp')}
          alt=""
          width={1344}
          height={756}
          loading="eager"
          decoding="async"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-transform"
          style={{
            transform: `translate3d(0, ${bgParallaxY}px, 0) scale(1.035)`,
          }}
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

        {/* Restrained editorial headline & copy — zero HUD bars, pills, or eyebrows */}
        <div
          className="pointer-events-none relative z-20 flex h-full w-full items-center px-6 md:px-12 2xl:px-[96px]"
          style={{
            opacity: decoctionOpacity,
          }}
        >
          <div className="max-w-[520px]">
            <h2 className="max-w-[14ch] text-balance text-[34px] leading-[1.08] font-medium tracking-[-0.02em] text-[#F5EFE4] md:text-[44px] 2xl:text-[52px]">
              Gravity pulls thick decoction straight down
            </h2>
            <p className="mt-5 max-w-[36ch] text-[16px] leading-[1.6] text-[#EAE2D5]">
              The calibrated 0.8 mm grid filters sediment while keeping
              body, oil, and crema intact from the final drip into hot milk.
            </p>

            {/* Compact brew spec box matching the dark espresso limewash palette */}
            <dl className="mt-8 w-fit rounded-[8px] border border-[#C8B598]/24 bg-[#261B14]/65 px-5 py-4 backdrop-blur-[2px]">
              <div className="grid grid-cols-[auto_auto_1fr] items-center gap-x-3 gap-y-3 text-[13.5px] leading-[1.4]">
                <Droplet
                  className="h-4 w-4 shrink-0 text-[#C8B598]"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <dt className="tracking-[0.06em] text-[#C8B598] uppercase">
                  Decoction yield
                </dt>
                <dd className="num-price pl-2 text-[#F5EFE4]">
                  200 ml / 350 ml
                </dd>

                <Clock
                  className="h-4 w-4 shrink-0 text-[#C8B598]"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <dt className="tracking-[0.06em] text-[#C8B598] uppercase">
                  Extraction time
                </dt>
                <dd className="pl-2 text-[#F5EFE4]">15–20 min slow drip</dd>

                <Gauge
                  className="h-4 w-4 shrink-0 text-[#C8B598]"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <dt className="tracking-[0.06em] text-[#C8B598] uppercase">
                  Pressure
                </dt>
                <dd className="pl-2 text-[#F5EFE4]">Gravity fed, zero seals</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
