interface AnatomyLayer {
  id: string;
  label: string;
  spec: string;
  detail: string;
  fadeStart: number;
  fadeEnd: number;
  topPercent: string;
  anchorOffsetPx: number;
}

const ANATOMY_LAYERS: AnatomyLayer[] = [
  {
    id: 'lid',
    label: 'Stepped Finial Lid',
    spec: 'Turned solid brass',
    detail: 'Tight thermal seal traps steam and maintains brew temperature.',
    fadeStart: 0.30,
    fadeEnd: 0.38,
    topPercent: '27%',
    anchorOffsetPx: 80,
  },
  {
    id: 'upper',
    label: 'Upper Decoction Chamber',
    spec: '1.4 mm wall, kalai lined',
    detail: 'Even heat distribution with hand-tinned food-contact interior.',
    fadeStart: 0.42,
    fadeEnd: 0.50,
    topPercent: '42%',
    anchorOffsetPx: 72,
  },
  {
    id: 'perforations',
    label: 'Gravity Perforation Plate',
    spec: '0.8 mm drilled grid',
    detail: 'Calibrated flow rate for thick, sediment-free morning decoction.',
    fadeStart: 0.54,
    fadeEnd: 0.62,
    topPercent: '58%',
    anchorOffsetPx: 66,
  },
  {
    id: 'lower',
    label: 'Lower Decoction Vessel',
    spec: '200 ml or 350 ml yield',
    detail: 'Holds a full morning pour without thin-tin heat loss.',
    fadeStart: 0.65,
    fadeEnd: 0.72,
    topPercent: '71%',
    anchorOffsetPx: 68,
  },
  {
    id: 'base',
    label: 'Silicone Base Ring',
    spec: 'Matte food-grade grip',
    detail: 'Dampens clatter and protects stone or wood countertops.',
    fadeStart: 0.75,
    fadeEnd: 0.82,
    topPercent: '83%',
    anchorOffsetPx: 64,
  },
];

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

// Inline SVG data URI film-grain texture (no external network request, matte photo feel)
const FILM_GRAIN_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

interface AnatomyProps {
  progress: number;
}

export function Anatomy({ progress }: AnatomyProps) {
  // Hold fully exploded until 0.88, then smoothly fade across 0.88 → 0.96
  const exitFade = progress > 0.88 ? Math.max(0, 1 - (progress - 0.88) / 0.08) : 1;

  return (
    <section
      id="anatomy"
      aria-label="Semb No. 1 Anatomy"
      className="relative z-10 min-h-[290vh] w-full overflow-x-clip bg-[#0E0A07] pb-0 text-[#EDE1CE]"
    >
      <div
        className="sticky top-0 flex h-[100svh] w-full items-stretch px-6 md:px-12 2xl:px-[96px]"
        style={{ opacity: exitFade }}
      >
        {/* Radial warm-bronze backlight anchored directly behind the exploded 3D brewer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse 42% 65% at 50% 54%, rgba(184, 145, 74, 0.14) 0%, rgba(28, 20, 14, 0.45) 48%, rgba(14, 10, 7, 1) 100%)',
          }}
        />

        {/* Faint diagonal warm window-beam wash from upper-left echoing the Hero lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'linear-gradient(132deg, rgba(255, 228, 189, 0.04) 0%, rgba(255, 228, 189, 0.015) 28%, transparent 56%)',
          }}
        />

        {/* Subtle matte photographic film grain */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 opacity-[0.035]"
          style={{
            backgroundImage: FILM_GRAIN_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '180px 180px',
          }}
        />

        {/* Left column: editorial serif headline, philosophy note, and bottom architectural spec strip */}
        <div className="relative z-10 flex w-full flex-col justify-between pt-[108px] pb-[48px] lg:w-[34%] 2xl:pt-[124px]">
          <div className="max-w-[400px]">
            <h2
              className="text-[36px] leading-[1.08] font-normal tracking-[-0.02em] text-[#EDE1CE] md:text-[44px] 2xl:text-[50px]"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              Five solid parts.
              <br />
              <span className="text-[#EDE1CE]/80">
                Built for slow morning decoction.
              </span>
            </h2>
            <p className="mt-5 max-w-[36ch] text-[15px] leading-[1.6] text-[#C8B9A6]/85">
              Spun from heavy-gauge brass and hand-tinned inside with food-safe
              kalai—zero plastic seals, zero tin-can heat loss.
            </p>
          </div>

          {/* Architectural 3-stat spec strip anchored on a single 1px top hairline */}
          <dl className="grid grid-cols-3 gap-5 border-t border-[#EDE1CE]/12 pt-5">
            <div>
              <dt className="text-[12px] text-[#B8914A]/90">Height</dt>
              <dd className="num-code mt-1 text-[18px] font-medium text-[#EDE1CE]">
                17 cm
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#B8914A]/90">Wall Gauge</dt>
              <dd className="num-code mt-1 text-[18px] font-medium text-[#EDE1CE]">
                1.4 mm
              </dd>
            </div>
            <div>
              <dt className="text-[12px] text-[#B8914A]/90">Perforation</dt>
              <dd className="num-code mt-1 text-[18px] font-medium text-[#EDE1CE]">
                0.8 mm
              </dd>
            </div>
          </dl>
        </div>

        {/* Mobile compact inline callouts when viewing below lg */}
        <div className="pointer-events-none absolute right-6 bottom-[120px] left-6 z-10 flex flex-col gap-2 lg:hidden">
          {ANATOMY_LAYERS.map((layer) => {
            const t = clamp01(
              (progress - layer.fadeStart) / (layer.fadeEnd - layer.fadeStart),
            );
            if (t < 0.35) return null;
            return (
              <div
                key={`mob-${layer.id}`}
                style={{ opacity: t }}
                className="border-t border-[#EDE1CE]/12 pt-2"
              >
                <p
                  className="text-[14px] text-[#EDE1CE]"
                  style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                >
                  {layer.label}
                </p>
                <p className="text-[12px] text-[#C8B9A6]/80">{layer.detail}</p>
              </div>
            );
          })}
        </div>

        {/* Viewport-anchored brass leader lines running from each 3D mesh rim to serif callouts */}
        <div className="pointer-events-none absolute inset-0 z-10 hidden lg:block">
          {ANATOMY_LAYERS.map((layer) => {
            const t = clamp01(
              (progress - layer.fadeStart) / (layer.fadeEnd - layer.fadeStart),
            );
            const textShiftX = (1 - t) * 10;
            return (
              <div
                key={layer.id}
                style={{
                  top: layer.topPercent,
                  left: `calc(50% + ${layer.anchorOffsetPx}px)`,
                  opacity: t,
                }}
                className="absolute right-6 flex -translate-y-1/2 items-center md:right-12 2xl:right-[96px]"
              >
                {/* Crisp 4px hollow brass circle right at the 3D mesh rim */}
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full border border-[#B8914A]/90 bg-transparent"
                  style={{ transform: `scale(${0.65 + 0.35 * t})` }}
                />
                {/* Fine 1px solid brass leader line */}
                <span
                  aria-hidden="true"
                  className="h-px flex-1 origin-left"
                  style={{
                    backgroundColor: 'rgba(184, 145, 74, 0.35)',
                    transform: `scaleX(${t})`,
                  }}
                />
                <div
                  className="ml-4 w-[276px] shrink-0 text-left"
                  style={{ transform: `translate3d(${textShiftX}px, 0, 0)` }}
                >
                  <p
                    className="text-[16px] leading-[1.2] font-normal text-[#EDE1CE]"
                    style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                  >
                    {layer.label}
                  </p>
                  <p className="num-code mt-0.5 text-[12px] text-[#B8914A]/90">
                    {layer.spec}
                  </p>
                  <p className="mt-1 text-[13px] leading-[1.45] text-[#C8B9A6]/80">
                    {layer.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
