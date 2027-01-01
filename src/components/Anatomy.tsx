import { assetUrl } from '../lib/assetUrl';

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
    topPercent: '25%',
    anchorOffsetPx: 86,
  },
  {
    id: 'upper',
    label: 'Upper Decoction Chamber',
    spec: '1.4 mm wall, kalai lined',
    detail: 'Even heat distribution with hand-tinned food-contact interior.',
    fadeStart: 0.42,
    fadeEnd: 0.50,
    topPercent: '40%',
    anchorOffsetPx: 78,
  },
  {
    id: 'perforations',
    label: 'Gravity Perforation Plate',
    spec: '0.8 mm drilled grid',
    detail: 'Calibrated flow rate for thick, sediment-free morning decoction.',
    fadeStart: 0.54,
    fadeEnd: 0.62,
    topPercent: '56%',
    anchorOffsetPx: 72,
  },
  {
    id: 'lower',
    label: 'Lower Decoction Vessel',
    spec: '200 ml or 350 ml yield',
    detail: 'Holds a full morning pour without thin-tin heat loss.',
    fadeStart: 0.65,
    fadeEnd: 0.72,
    topPercent: '70%',
    anchorOffsetPx: 74,
  },
  {
    id: 'base',
    label: 'Silicone Base Ring',
    spec: 'Matte food-grade grip',
    detail: 'Dampens clatter and protects stone or wood countertops.',
    fadeStart: 0.75,
    fadeEnd: 0.82,
    topPercent: '84%',
    anchorOffsetPx: 70,
  },
];

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

// Darkened espresso/bronze palette tuned for crisp contrast over sunlit plaster backdrop

interface AnatomyProps {
  progress: number;
}

export function Anatomy({ progress }: AnatomyProps) {
  // Hold fully exploded until 0.92, then smoothly fade across 0.92 → 0.98
  const exitFade = progress > 0.92 ? Math.max(0, 1 - (progress - 0.92) / 0.06) : 1;

  return (
    <section
      id="anatomy"
      aria-label="Semb No. 1 Anatomy"
      className="relative z-10 min-h-[290vh] w-full overflow-x-clip bg-[#EDE8DF] pb-0 text-[#1C140E]"
    >
      <div
        className="sticky top-0 flex h-[100svh] w-full items-stretch px-6 md:px-12 2xl:px-[96px]"
        style={{ opacity: exitFade }}
      >
        {/* Sunlit limewash plaster & honed limestone studio backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${assetUrl('anatomy-backdrop.jpg')})`,
          }}
        />

        {/* Left column: bolder editorial serif headline, larger summary, and grounded bottom specs */}
        <div className="relative z-10 flex w-full flex-col justify-between pt-[108px] pb-[48px] lg:w-[37%] 2xl:pt-[124px]">
          <div className="max-w-[540px]">
            <h2
              className="text-[42px] leading-[1.04] font-normal tracking-[-0.025em] text-[#1C140E] md:text-[54px] 2xl:text-[66px]"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              Five solid parts built for slow morning decoction
            </h2>
            <p className="mt-6 max-w-[40ch] text-[17px] leading-[1.52] text-[#3E3228] md:text-[19px] 2xl:text-[21px]">
              Spun from 1.4 mm brass with hand-tinned kalai inside the upper and
              lower chambers, holding heat steady through the drip without
              plastic seals.
            </p>
          </div>

          {/* Grounded 3-column dimension row scaled to anchor the bottom-left edge */}
          <dl className="grid max-w-[500px] grid-cols-3 gap-8">
            <div>
              <dt className="text-[13px] font-medium text-[#7A5B2B] 2xl:text-[15px]">Height</dt>
              <dd className="num-code mt-1 text-[24px] font-medium text-[#1C140E] md:text-[28px] 2xl:text-[34px]">
                17 cm
              </dd>
            </div>
            <div>
              <dt className="text-[13px] font-medium text-[#7A5B2B] 2xl:text-[15px]">Wall Gauge</dt>
              <dd className="num-code mt-1 text-[24px] font-medium text-[#1C140E] md:text-[28px] 2xl:text-[34px]">
                1.4 mm
              </dd>
            </div>
            <div>
              <dt className="text-[13px] font-medium text-[#7A5B2B] 2xl:text-[15px]">Perforation</dt>
              <dd className="num-code mt-1 text-[24px] font-medium text-[#1C140E] md:text-[28px] 2xl:text-[34px]">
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
                className="border-t border-[#1C140E]/15 pt-2"
              >
                <p
                  className="text-[14px] text-[#1C140E]"
                  style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                >
                  {layer.label}
                </p>
                <p className="text-[12px] text-[#3E3228]">{layer.detail}</p>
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
                {/* Crisp hollow bronze circle right at the 3D mesh rim */}
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full border border-[#7A5B2B] bg-transparent"
                  style={{ transform: `scale(${0.65 + 0.35 * t})` }}
                />
                {/* Fine 1px solid bronze leader line */}
                <span
                  aria-hidden="true"
                  className="h-px flex-1 origin-left"
                  style={{
                    backgroundColor: 'rgba(122, 91, 43, 0.5)',
                    transform: `scaleX(${t})`,
                  }}
                />
                <div
                  className="ml-4 w-[320px] shrink-0 text-left 2xl:w-[380px]"
                  style={{ transform: `translate3d(${textShiftX}px, 0, 0)` }}
                >
                  <p
                    className="text-[20px] leading-[1.18] font-normal text-[#1C140E] 2xl:text-[22px]"
                    style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                  >
                    {layer.label}
                  </p>
                  <p className="num-code mt-0.5 text-[13px] font-medium text-[#7A5B2B] 2xl:text-[14px]">
                    {layer.spec}
                  </p>
                  <p className="mt-1 text-[14.5px] leading-[1.42] text-[#3E3228] 2xl:text-[15.5px]">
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
