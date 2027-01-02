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

        {/* Restrained editorial headline & copy — sized boldly to fill the left dark limewash wall */}
        <div
          className="pointer-events-none relative z-20 flex h-full w-full items-center px-6 pt-12 pb-8 md:px-12 2xl:px-[96px]"
          style={{
            opacity: decoctionOpacity,
          }}
        >
          <div className="w-full max-w-[640px] lg:w-[46vw] lg:max-w-[680px]">
            <h2 className="text-balance text-[40px] leading-[1.04] font-medium tracking-[-0.025em] text-[#F5EFE4] md:text-[52px] xl:text-[60px] 2xl:text-[68px]">
              Gravity pulls thick, slow decoction straight down into the cup
            </h2>
            <p className="mt-7 max-w-[52ch] text-[16.5px] leading-[1.6] text-[#EAE2D5] md:text-[18px] 2xl:text-[20px]">
              The calibrated 0.8 mm perforation grid slows the gravity drip
              naturally, filtering out fine sediment while keeping the rich
              coffee oils, heavy body, and velvety crema intact. As boiling
              water settles through the dark-roasted grounds and chicory blend,
              thick aromatic decoction collects drop by drop inside the
              hand-tinned lower chamber—ready to be poured straight into hot
              frothy milk with zero paper filters or plastic seals.
            </p>

            {/* Compact brew spec box matching the dark espresso limewash palette */}
            <dl className="mt-10 w-full max-w-[520px] rounded-[8px] border border-[#C8B598]/24 bg-[#261B14]/65 px-6 py-5 backdrop-blur-[2px]">
              <div className="grid grid-cols-[auto_auto_1fr] items-center gap-x-4 gap-y-4 text-[14px] leading-[1.4] md:text-[15.5px]">
                <Droplet
                  className="h-[18px] w-[18px] shrink-0 text-[#C8B598]"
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
                  className="h-[18px] w-[18px] shrink-0 text-[#C8B598]"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <dt className="tracking-[0.06em] text-[#C8B598] uppercase">
                  Extraction time
                </dt>
                <dd className="pl-2 text-[#F5EFE4]">15–20 min slow drip</dd>

                <Gauge
                  className="h-[18px] w-[18px] shrink-0 text-[#C8B598]"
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
