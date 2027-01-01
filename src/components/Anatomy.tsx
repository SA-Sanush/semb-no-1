interface AnatomyLayer {
  id: string;
  label: string;
  spec: string;
  detail: string;
  fadeStart: number;
  fadeEnd: number;
  jumpProgress: number;
  topPercent: string;
  anchorOffsetPx: number;
}

// Left column: clean Nippo index (titles + click-to-jump).
// Right leader-line callouts: anchored directly from each exploded 3D part edge to the text.
const ANATOMY_LAYERS: AnatomyLayer[] = [
  {
    id: 'lid',
    label: 'Stepped Finial Lid',
    spec: 'Turned solid brass',
    detail: 'Tight thermal seal traps steam and maintains brew temperature.',
    fadeStart: 0.33,
    fadeEnd: 0.40,
    jumpProgress: 0.41,
    topPercent: '32%',
    anchorOffsetPx: 80,
  },
  {
    id: 'upper',
    label: 'Upper Decoction Chamber',
    spec: '1.4 mm wall, kalai lined',
    detail: 'Even heat distribution with hand-tinned food-contact interior.',
    fadeStart: 0.45,
    fadeEnd: 0.52,
    jumpProgress: 0.53,
    topPercent: '48%',
    anchorOffsetPx: 72,
  },
  {
    id: 'perforations',
    label: 'Gravity Perforation Plate',
    spec: '0.8 mm drilled grid',
    detail: 'Calibrated flow rate for thick, sediment-free morning decoction.',
    fadeStart: 0.57,
    fadeEnd: 0.64,
    jumpProgress: 0.65,
    topPercent: '65%',
    anchorOffsetPx: 66,
  },
  {
    id: 'lower',
    label: 'Lower Decoction Vessel',
    spec: '200 ml or 350 ml yield',
    detail: 'Holds a full morning pour without thin-tin heat loss.',
    fadeStart: 0.68,
    fadeEnd: 0.74,
    jumpProgress: 0.75,
    topPercent: '78%',
    anchorOffsetPx: 68,
  },
  {
    id: 'base',
    label: 'Silicone Base Ring',
    spec: 'Matte food-grade grip',
    detail: 'Dampens clatter and protects stone or wood countertops.',
    fadeStart: 0.78,
    fadeEnd: 0.84,
    jumpProgress: 0.85,
    topPercent: '91%',
    anchorOffsetPx: 64,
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

  // Determine which single part is currently focused for the left-hand editorial note
  const activeLayer =
    [...ANATOMY_LAYERS]
      .reverse()
      .find((layer) => progress >= layer.fadeStart) ?? ANATOMY_LAYERS[0];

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
        {/* Subtle chiaroscuro studio depth matching the Hero's upper-left window key light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse 68% 62% at 22% 18%, color-mix(in srgb, var(--brass-mark) 14%, transparent) 0%, transparent 62%), radial-gradient(ellipse 48% 58% at 50% 56%, color-mix(in srgb, var(--brass-mark) 10%, transparent) 0%, transparent 72%), linear-gradient(to bottom, color-mix(in srgb, var(--surface) 45%, transparent) 0%, transparent 28%, transparent 74%, color-mix(in srgb, var(--surface) 55%, transparent) 100%)',
          }}
        />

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
          {/* Left column: active editorial note + clickable Nippo index */}
          <div className="flex flex-col lg:col-span-4">
            <ul className="space-y-2.5">
              {ANATOMY_LAYERS.map((layer) => {
                const t = clamp01(
                  (progress - layer.fadeStart) / (layer.fadeEnd - layer.fadeStart),
                );
                const opacity = 0.42 + 0.58 * t;
                const isActive = layer.id === activeLayer.id && progress >= layer.fadeStart;
                return (
                  <li key={layer.id}>
                    <button
                      type="button"
                      onClick={() => jumpToLayer(layer.jumpProgress)}
                      className="group flex w-full flex-col py-2 text-left transition-opacity duration-200 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-action-upi"
                      style={{
                        opacity,
                        fontFamily: '"Nippo", "IBM Plex Sans", system-ui, sans-serif',
                      }}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className={`h-px shrink-0 bg-brass-mark transition-all duration-300 ${
                            isActive ? 'w-6 opacity-100' : 'w-2 opacity-40 group-hover:w-4'
                          }`}
                        />
                        <span
                          className={`text-[21px] font-medium tracking-[-0.015em] md:text-[24px] 2xl:text-[27px] ${
                            isActive ? 'text-ink-primary' : 'text-ink-secondary'
                          }`}
                        >
                          {layer.label}
                        </span>
                      </span>
                      {/* Mobile-only description shown cleanly when layer activates */}
                      {isActive && (
                        <span className="mt-1 pl-9 text-[13px] leading-[1.45] text-ink-secondary lg:hidden">
                          {layer.detail}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Non-repeating hardware dimension ledger anchored bottom-left */}
        <dl className="pointer-events-none absolute bottom-8 left-6 z-10 hidden items-end gap-8 border-t border-border pt-4 md:left-12 md:flex 2xl:bottom-[52px] 2xl:left-[96px]">
          <div>
            <dt className="text-[12px] text-ink-secondary">Height</dt>
            <dd className="num-code mt-0.5 text-[18px] font-medium text-ink-primary">17 cm</dd>
          </div>
          <div>
            <dt className="text-[12px] text-ink-secondary">Wall Gauge</dt>
            <dd className="num-code mt-0.5 text-[18px] font-medium text-ink-primary">1.4 mm</dd>
          </div>
          <div>
            <dt className="text-[12px] text-ink-secondary">Perforation</dt>
            <dd className="num-code mt-0.5 text-[18px] font-medium text-ink-primary">0.8 mm</dd>
          </div>
        </dl>

        {/* Viewport-anchored precision leader lines running directly from each 3D part edge to its callout */}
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
                {/* Machined brass anchor ring right at the 3D part edge */}
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full border border-brass-mark bg-canvas"
                  style={{
                    transform: `scale(${0.6 + 0.4 * t})`,
                  }}
                />
                {/* Gradient hairline drawing smoothly out from the part edge toward the text */}
                <span
                  aria-hidden="true"
                  className="h-px flex-1 origin-left"
                  style={{
                    background:
                      'linear-gradient(to right, var(--brass-mark), var(--border-strong))',
                    transform: `scaleX(${t})`,
                  }}
                />
                {/* Fine vertical terminus tick meeting the text block */}
                <span
                  aria-hidden="true"
                  className="h-2.5 w-px shrink-0 bg-border-strong"
                  style={{ opacity: t }}
                />
                <div
                  className="ml-4 w-[276px] shrink-0 text-left"
                  style={{
                    fontFamily: '"Nippo", "IBM Plex Sans", system-ui, sans-serif',
                    transform: `translate3d(${textShiftX}px, 0, 0)`,
                  }}
                >
                  <p className="text-[16px] font-medium tracking-[-0.01em] text-ink-primary">
                    {layer.label}
                  </p>
                  <p className="mt-0.5 text-[13px] font-normal text-ink-secondary">
                    {layer.spec}
                  </p>
                  <p className="mt-1 text-[13px] leading-[1.45] font-normal text-ink-secondary">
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
