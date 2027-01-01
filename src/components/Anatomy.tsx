interface AnatomyLayer {
  id: string;
  num: string;
  label: string;
  detail: string;
  fadeStart: number;
  fadeEnd: number;
  topPercent: string;
}

// Left column = minimal numbered index (titles only).
// Right leader-line callouts = exclusive home of technical descriptions.
const ANATOMY_LAYERS: AnatomyLayer[] = [
  {
    id: 'lid',
    num: '01',
    label: 'Stepped Finial Lid',
    detail: 'Tight thermal seal traps steam and maintains brew temperature.',
    fadeStart: 0.33,
    fadeEnd: 0.40,
    topPercent: '18%',
  },
  {
    id: 'upper',
    num: '02',
    label: 'Upper Decoction Chamber',
    detail: '1.4 mm spun brass with even heat retention and hand-tinned kalai interior.',
    fadeStart: 0.45,
    fadeEnd: 0.52,
    topPercent: '34%',
  },
  {
    id: 'perforations',
    num: '03',
    label: 'Gravity Perforation Plate',
    detail: 'Calibrated flow rate for thick, sediment-free morning decoction.',
    fadeStart: 0.57,
    fadeEnd: 0.64,
    topPercent: '49%',
  },
  {
    id: 'lower',
    num: '04',
    label: 'Lower Decoction Vessel',
    detail: 'Holds a full morning pour without thin-tin heat loss.',
    fadeStart: 0.68,
    fadeEnd: 0.74,
    topPercent: '65%',
  },
  {
    id: 'base',
    num: '05',
    label: 'Silicone Base Ring',
    detail: 'Dampens clatter and protects stone or wood countertops.',
    fadeStart: 0.78,
    fadeEnd: 0.84,
    topPercent: '80%',
  },
];

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x));
}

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
      className="relative z-10 min-h-[290vh] w-full overflow-x-clip bg-gradient-to-b from-[#120D0A] via-[#15100C] to-[#18120E] pb-0 text-[#EDE1CE]"
    >
      <div
        className="sticky top-0 flex h-screen w-full items-center px-6 md:px-12 2xl:px-[96px]"
        style={{ opacity: exitFade }}
      >
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left column (~34% width): Crisp minimal numbered index (titles only) */}
          <div className="flex flex-col lg:col-span-4">
            <p className="font-mono text-[12px] tracking-[0.2em] text-[#B8914A] uppercase">
              01 — ANATOMY
            </p>
            <h2
              className="mt-4 font-serif text-[32px] leading-[1.12] font-normal text-[#EDE1CE] md:text-[42px] 2xl:text-[50px]"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              Built to hold heat.
              <br />
              Engineered to last.
            </h2>

            <ol className="mt-10 divide-y divide-[#B8914A]/20 border-t border-b border-[#B8914A]/20">
              {ANATOMY_LAYERS.map((layer) => {
                const t = clamp01(
                  (progress - layer.fadeStart) / (layer.fadeEnd - layer.fadeStart),
                );
                const opacity = 0.28 + 0.72 * t;
                return (
                  <li
                    key={layer.id}
                    className="flex items-baseline gap-4 py-3.5"
                    style={{ opacity }}
                  >
                    <span className="font-mono text-[12px] tracking-[0.08em] text-[#B8914A]">
                      {layer.num}
                    </span>
                    <span
                      className={`text-[15px] font-medium 2xl:text-[16px] ${
                        t > 0.4 ? 'text-[#EDE1CE]' : 'text-[#C8B9A6]'
                      }`}
                    >
                      {layer.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Center-right open stage for the persistent 3D brewer + brass leader lines */}
          <div className="relative hidden h-[78vh] lg:col-span-8 lg:block">
            {ANATOMY_LAYERS.map((layer) => {
              const t = clamp01(
                (progress - layer.fadeStart) / (layer.fadeEnd - layer.fadeStart),
              );
              const shiftX = (1 - t) * 14;
              return (
                <div
                  key={layer.id}
                  style={{
                    top: layer.topPercent,
                    opacity: t,
                    transform: `translate3d(${shiftX}px, 0, 0)`,
                  }}
                  className="pointer-events-none absolute right-0 flex w-[42%] items-center"
                >
                  <span className="h-px flex-1 bg-[#B8914A]/60" />
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B8914A]" />
                  <div className="ml-4 w-[240px] shrink-0 text-left">
                    <p className="text-[14px] font-medium text-[#EDE1CE]">
                      {layer.label}
                    </p>
                    <p className="mt-0.5 text-[12px] leading-[1.38] text-[#C8B9A6]">
                      {layer.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
