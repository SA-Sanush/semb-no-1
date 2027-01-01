interface AnatomyLayer {
  id: string;
  label: string;
  spec: string;
  detail: string;
  fadeStart: number;
  fadeEnd: number;
  jumpProgress: number;
  topPercent: string;
}

// Left column: clean hairline index (titles + click-to-jump).
// Right leader-line callouts: exclusive home of technical specs & descriptions.
const ANATOMY_LAYERS: AnatomyLayer[] = [
  {
    id: 'lid',
    label: 'Stepped Finial Lid',
    spec: 'Turned solid brass',
    detail: 'Tight thermal seal traps steam and maintains brew temperature.',
    fadeStart: 0.33,
    fadeEnd: 0.40,
    jumpProgress: 0.41,
    topPercent: '18%',
  },
  {
    id: 'upper',
    label: 'Upper Decoction Chamber',
    spec: '1.4 mm wall, kalai lined',
    detail: 'Even heat distribution with hand-tinned food-contact interior.',
    fadeStart: 0.45,
    fadeEnd: 0.52,
    jumpProgress: 0.53,
    topPercent: '34%',
  },
  {
    id: 'perforations',
    label: 'Gravity Perforation Plate',
    spec: '0.8 mm drilled grid',
    detail: 'Calibrated flow rate for thick, sediment-free morning decoction.',
    fadeStart: 0.57,
    fadeEnd: 0.64,
    jumpProgress: 0.65,
    topPercent: '49%',
  },
  {
    id: 'lower',
    label: 'Lower Decoction Vessel',
    spec: '200 ml or 350 ml yield',
    detail: 'Holds a full morning pour without thin-tin heat loss.',
    fadeStart: 0.68,
    fadeEnd: 0.74,
    jumpProgress: 0.75,
    topPercent: '65%',
  },
  {
    id: 'base',
    label: 'Silicone Base Ring',
    spec: 'Matte food-grade grip',
    detail: 'Dampens clatter and protects stone or wood countertops.',
    fadeStart: 0.78,
    fadeEnd: 0.84,
    jumpProgress: 0.85,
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
  const stageFill = clamp01((progress - 0.28) / 0.56);

  const jumpToLayer = (targetProgress: number) => {
    const anatomyEl = document.getElementById('anatomy');
    const stageEl = anatomyEl?.parentElement;
    if (!stageEl) return;
    const stageTop = stageEl.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, stageEl.offsetHeight - window.innerHeight);
    window.scrollTo({
      top: stageTop + scrollable * targetProgress,
      behavior: 'smooth',
    });
  };

  return (
    <section
      id="anatomy"
      aria-label="Semb No. 1 Anatomy"
      className="relative z-10 min-h-[290vh] w-full overflow-x-clip bg-canvas pb-0 text-ink-primary transition-colors duration-200"
    >
      <div
        className="sticky top-0 flex h-[100svh] w-full items-center px-6 md:px-12 2xl:px-[96px]"
        style={{ opacity: exitFade }}
      >
        {/* Full-width centered display headline above the callouts, strictly behind the z-20 3D brewer */}
        <div
          aria-hidden="false"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 flex w-full justify-center px-4 pt-[92px] text-center select-none md:px-8 md:pt-[100px] 2xl:px-12 2xl:pt-[108px]"
        >
          <h2
            className="w-full text-[clamp(2.8rem,6.4vw,7.2rem)] leading-[1.06] font-normal tracking-normal text-ink-primary/88 md:whitespace-nowrap"
            style={{ fontFamily: '"Great Vibes", cursive' }}
          >
            Five solid parts for slow morning decoction
          </h2>
        </div>

        <div className="relative z-10 grid w-full grid-cols-1 items-center gap-8 pt-24 md:pt-28 lg:grid-cols-12">
          {/* Left column: shared site font stack (IBM Plex Sans + IBM Plex Mono) */}
          <div className="flex flex-col lg:col-span-4">
            <ul className="space-y-1">
              {ANATOMY_LAYERS.map((layer) => {
                const t = clamp01(
                  (progress - layer.fadeStart) / (layer.fadeEnd - layer.fadeStart),
                );
                const opacity = 0.42 + 0.58 * t;
                const isActive = t > 0.4;
                return (
                  <li key={layer.id}>
                    <button
                      type="button"
                      onClick={() => jumpToLayer(layer.jumpProgress)}
                      className="flex w-full flex-col py-3 text-left transition-opacity duration-200 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-action-upi"
                      style={{
                        opacity,
                        fontFamily: '"Nippo", "IBM Plex Sans", system-ui, sans-serif',
                      }}
                    >
                      <span
                        className={`text-[15px] font-medium tracking-[-0.01em] ${
                          isActive ? 'text-ink-primary' : 'text-ink-secondary'
                        }`}
                      >
                        {layer.label}
                      </span>
                      {/* Mobile-only description shown cleanly when layer activates */}
                      {isActive && (
                        <span className="mt-1 text-[13px] leading-[1.45] text-ink-secondary lg:hidden">
                          {layer.detail}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>

            {/* Hairline scroll progress bar */}
            <div className="mt-6 flex items-center gap-3">
              <div className="h-px flex-1 overflow-hidden bg-border">
                <div
                  className="h-full origin-left bg-ink-primary"
                  style={{ transform: `scaleX(${stageFill})` }}
                />
              </div>
              <span className="num-code text-[13px] font-normal text-ink-secondary">
                {Math.round(stageFill * 100)}%
              </span>
            </div>
          </div>

          {/* Center-right open stage for the persistent 3D brewer + hairline leader lines */}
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
                  className="pointer-events-none absolute right-0 flex w-[44%] items-center"
                >
                  <span className="h-px flex-1 bg-border-strong" />
                  <div className="ml-4 w-[264px] shrink-0 text-left">
                    <p className="text-[15px] font-semibold tracking-[-0.01em] text-ink-primary">
                      {layer.label}
                    </p>
                    <p className="num-code mt-0.5 text-[13px] font-normal text-ink-secondary">
                      {layer.spec}
                    </p>
                    <p className="mt-1 text-[13px] leading-[1.45] text-ink-secondary">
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
