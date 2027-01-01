interface AnatomyLayer {
  id: string;
  label: string;
  detail: string;
  activateAt: number;
  topPercent: string;
}

const ANATOMY_LAYERS: AnatomyLayer[] = [
  {
    id: 'lid',
    label: 'Stepped Finial Lid',
    detail: 'Tight thermal seal traps steam and maintains brew temperature.',
    activateAt: 0.36,
    topPercent: '18%',
  },
  {
    id: 'upper',
    label: '1.4 mm Spun-Brass Upper Chamber',
    detail: 'Even heat distribution; hand-tinned kalai interior.',
    activateAt: 0.43,
    topPercent: '34%',
  },
  {
    id: 'perforations',
    label: 'Precision Gravity Perforations',
    detail: 'Calibrated flow rate for thick, sediment-free decoction.',
    activateAt: 0.50,
    topPercent: '49%',
  },
  {
    id: 'lower',
    label: 'Lower Decoction Vessel',
    detail: 'Holds a full morning pour without thin-tin heat loss.',
    activateAt: 0.57,
    topPercent: '65%',
  },
  {
    id: 'base',
    label: 'Silicone Base Ring',
    detail: 'Dampens clatter and protects stone or wood countertops.',
    activateAt: 0.64,
    topPercent: '80%',
  },
];

interface AnatomyProps {
  progress: number;
}

export function Anatomy({ progress }: AnatomyProps) {
  // Smoothly fade callouts out during exit window (0.76 → 0.90) before sticky container unpins
  const exitFade =
    progress > 0.76
      ? Math.max(0, 1 - (progress - 0.76) / 0.14)
      : 1;

  return (
    <section
      id="anatomy"
      aria-label="Semb No. 1 Anatomy"
      className="relative z-10 min-h-[340vh] w-full overflow-x-clip bg-gradient-to-b from-[#120D0A] via-[#15100C] to-[#18120E] text-[#EDE1CE]"
    >
      <div
        className="sticky top-0 flex h-screen w-full items-center px-6 transition-opacity duration-200 md:px-12 2xl:px-[96px]"
        style={{ opacity: exitFade }}
      >
        <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left column (~34% width): Editorial headline + sequential synced layer list */}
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
                const active = progress >= layer.activateAt;
                return (
                  <li
                    key={layer.id}
                    className={`py-3.5 transition-opacity duration-300 ${
                      active ? 'opacity-100' : 'opacity-40'
                    }`}
                  >
                    <p
                      className={`text-[14px] font-medium transition-colors duration-300 2xl:text-[15px] ${
                        active ? 'text-[#EDE1CE]' : 'text-[#C8B9A6]'
                      }`}
                    >
                      {layer.label}
                    </p>
                    <p className="mt-1 text-[13px] leading-[1.4] text-[#C8B9A6]/90">
                      {layer.detail}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Center-right open stage for the persistent 3D brewer + brass leader lines */}
          <div className="relative hidden h-[78vh] lg:col-span-8 lg:block">
            {ANATOMY_LAYERS.map((layer) => {
              const active = progress >= layer.activateAt && progress < 0.86;
              return (
                <div
                  key={layer.id}
                  style={{ top: layer.topPercent }}
                  className={`pointer-events-none absolute right-0 flex w-[42%] items-center transition-all duration-300 ${
                    active
                      ? 'translate-x-0 opacity-100'
                      : 'translate-x-3 opacity-0'
                  }`}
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
