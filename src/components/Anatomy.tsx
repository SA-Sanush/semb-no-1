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
        {/* Subtle architectural drafting vectors echoing spun-brass lathe geometry (z-0, pointer-events-none) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        >
          {/* Center concentric lathe-section rings & vertical datum axis behind the 3D brewer */}
          <svg
            viewBox="0 0 800 800"
            fill="none"
            className="absolute top-[56%] left-1/2 h-[min(78vh,680px)] w-[min(78vh,680px)] -translate-x-1/2 -translate-y-1/2"
            style={{
              opacity: 0.12 + 0.14 * clamp01((progress - 0.18) / 0.25),
            }}
          >
            {/* Outer tolerance ring — slowly rotates with scroll */}
            <g
              style={{
                transformOrigin: '400px 400px',
                transform: `rotate(${progress * 32}deg)`,
              }}
            >
              <circle
                cx="400"
                cy="400"
                r="350"
                stroke="var(--border-strong)"
                strokeWidth="0.9"
                strokeDasharray="3 10"
              />
              <circle
                cx="400"
                cy="400"
                r="292"
                stroke="var(--brass-mark)"
                strokeWidth="0.75"
                strokeOpacity="0.6"
              />
              {/* Precision degree ticks at cardinal intervals */}
              <line x1="400" y1="36" x2="400" y2="54" stroke="var(--brass-mark)" strokeWidth="1" />
              <line x1="400" y1="746" x2="400" y2="764" stroke="var(--brass-mark)" strokeWidth="1" />
              <line x1="36" y1="400" x2="54" y2="400" stroke="var(--brass-mark)" strokeWidth="1" />
              <line x1="746" y1="400" x2="764" y2="400" stroke="var(--brass-mark)" strokeWidth="1" />
            </g>

            {/* Inner section geometry & vertical datum axis */}
            <circle
              cx="400"
              cy="400"
              r="210"
              stroke="var(--border-strong)"
              strokeWidth="0.7"
              strokeOpacity="0.75"
            />
            <ellipse
              cx="400"
              cy="400"
              rx="145"
              ry="34"
              stroke="var(--brass-mark)"
              strokeWidth="0.7"
              strokeOpacity="0.45"
            />
            <line
              x1="400"
              y1="62"
              x2="400"
              y2="738"
              stroke="var(--border-strong)"
              strokeWidth="0.65"
              strokeOpacity="0.45"
              strokeDasharray="2 8"
            />
          </svg>

          {/* Upper-left concentric drafting quarter-arcs */}
          <svg
            viewBox="0 0 420 420"
            fill="none"
            className="absolute top-0 left-0 h-[340px] w-[340px] md:h-[420px] md:w-[420px]"
            style={{ opacity: 0.14 }}
          >
            <path d="M 0 180 A 180 180 0 0 0 180 0" stroke="var(--border-strong)" strokeWidth="0.8" />
            <path d="M 0 265 A 265 265 0 0 0 265 0" stroke="var(--brass-mark)" strokeWidth="0.7" strokeDasharray="4 12" />
            <path d="M 0 360 A 360 360 0 0 0 360 0" stroke="var(--border-strong)" strokeWidth="0.6" />
          </svg>

          {/* Lower-left minimal geometric bracket accent */}
          <svg
            viewBox="0 0 260 160"
            fill="none"
            className="absolute bottom-8 left-6 hidden h-[110px] w-[190px] md:block 2xl:left-[96px]"
            style={{ opacity: 0.18 }}
          >
            <line x1="0" y1="140" x2="180" y2="140" stroke="var(--brass-mark)" strokeWidth="0.75" />
            <line x1="0" y1="140" x2="0" y2="88" stroke="var(--border-strong)" strokeWidth="0.75" />
            <circle cx="180" cy="140" r="2.5" stroke="var(--brass-mark)" strokeWidth="0.8" />
            <path d="M 28 140 A 48 48 0 0 1 76 92" stroke="var(--border-strong)" strokeWidth="0.65" />
          </svg>

          {/* Lower-right nested vessel-contour arcs */}
          <svg
            viewBox="0 0 380 380"
            fill="none"
            className="absolute right-0 bottom-0 h-[280px] w-[280px] md:h-[360px] md:w-[360px]"
            style={{ opacity: 0.14 }}
          >
            <path d="M 380 140 A 240 240 0 0 0 140 380" stroke="var(--brass-mark)" strokeWidth="0.7" strokeDasharray="3 10" />
            <path d="M 380 230 A 150 150 0 0 0 230 380" stroke="var(--border-strong)" strokeWidth="0.8" />
            <line x1="320" y1="380" x2="320" y2="290" stroke="var(--border-strong)" strokeWidth="0.65" />
          </svg>
        </div>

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
            <ul className="space-y-2.5">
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
                      className="flex w-full flex-col py-2.5 text-left transition-opacity duration-200 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-action-upi"
                      style={{
                        opacity,
                        fontFamily: '"Nippo", "IBM Plex Sans", system-ui, sans-serif',
                      }}
                    >
                      <span
                        className={`text-[19px] font-medium tracking-[-0.01em] md:text-[22px] 2xl:text-[24px] ${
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
          </div>

        </div>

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
