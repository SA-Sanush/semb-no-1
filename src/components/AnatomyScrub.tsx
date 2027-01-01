import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useTheme } from '../lib/theme';
import { assetUrl } from '../lib/assetUrl';

const HAS_BLENDER_FRAMES = true;

type FinishMode = 'brass' | 'tin';

const ANATOMY_FEATURES = [
  {
    name: 'Turned brass lid',
    benefit: 'Locks brew steam inside the upper chamber for steady extraction.',
    img: assetUrl('frames/feat-lid.webp'),
    alt: 'Turned brass lid fitted with steam-retention lip and stepped finial knob',
  },
  {
    name: 'Plunger and press disc',
    benefit: 'Compresses ground coffee evenly for a clean gravity drip.',
    img: assetUrl('frames/feat-plunger.webp'),
    alt: 'Brass plunger stem and perforated press disc detail',
  },
  {
    name: 'Upper brewing chamber',
    benefit: 'Spun at 1.4 mm wall thickness to hold water heat longer.',
    img: assetUrl('frames/feat-upper.webp'),
    alt: 'Spun 1.4 mm upper brewing chamber with flared rim',
  },
  {
    name: 'Lower decoction vessel',
    benefit: 'Hand-tinned kalai lining protects coffee aroma from raw brass.',
    img: assetUrl('frames/feat-lower.webp'),
    alt: 'Lower decoction vessel with brushed brass shell and pewter-tin interior',
  },
  {
    name: 'Anti-wobble silicone ring',
    benefit: 'Grippy countertop ring stops slipping and scratching wet granite.',
    img: assetUrl('frames/feat-base.webp'),
    alt: 'Matte dark charcoal silicone anti-wobble base ring',
  },
  {
    name: 'Hand-tinned kalai wall',
    benefit: 'Pure tin food-contact interior keeps brewed coffee off raw brass during steeping.',
    img: assetUrl('frames/feat-cross-section.webp'),
    alt: 'Chiaroscuro macro view of the hand-tinned kalai interior lining',
  },
] as const;

const TOTAL_FRAMES = 60;

function drawFallbackNotice(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number,
  isDark: boolean,
) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = isDark ? '#1B2420' : '#EAF0ED';
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = isDark ? '#8FA197' : '#55655C';
  ctx.font = `500 ${Math.round(Math.min(width, height) * 0.024)}px "IBM Plex Mono", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(`Loading assembly frame ${Math.round(progress * 59)} / 59`, width / 2, height / 2);
}

/**
 * Only expressive scroll-scrubbed animation on the site (AGENTS.md Section D).
 */
export function AnatomyScrub() {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const tinImgRef = useRef<HTMLImageElement | null>(null);
  const [finishMode, setFinishMode] = useState<FinishMode>('brass');
  const [scrollProgress, setScrollProgress] = useState(0);
  const [loadedTick, setLoadedTick] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const labelParallaxY = useTransform(scrollYProgress, [0, 1], [16, -16]);

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (val) => {
      const clamped = Math.max(0, Math.min(1, (val - 0.12) / 0.72));
      setScrollProgress(clamped);
    });
    return () => unsubscribe();
  }, [scrollYProgress]);

  // Progressive non-blocking preload: Frame 0 first, remaining frames during idle time.
  useEffect(() => {
    if (!HAS_BLENDER_FRAMES) return;
    let active = true;
    let idleId: number | null = null;
    let timerId: number | null = null;

    const loadFrame = (idx: number) => {
      if (!active || framesRef.current[idx]) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = assetUrl(`frames/frame-${String(idx).padStart(2, '0')}.webp`);
      img.onload = () => {
        if (!active) return;
        framesRef.current[idx] = img;
        if (idx === 0 || idx === TOTAL_FRAMES - 1) {
          setLoadedTick((t) => t + 1);
        }
      };
    };

    const scheduleRemaining = () => {
      let cursor = 1;
      const stepBatch = () => {
        if (!active) return;
        const batchEnd = Math.min(TOTAL_FRAMES, cursor + 6);
        for (; cursor < batchEnd; cursor += 1) {
          loadFrame(cursor);
        }
        if (cursor < TOTAL_FRAMES) {
          if ('requestIdleCallback' in globalThis) {
            idleId = window.requestIdleCallback(stepBatch, { timeout: 500 });
          } else {
            timerId = globalThis.setTimeout(stepBatch, 60);
          }
        }
      };
      if ('requestIdleCallback' in globalThis) {
        idleId = window.requestIdleCallback(stepBatch, { timeout: 600 });
      } else {
        timerId = globalThis.setTimeout(stepBatch, 120);
      }
    };

    loadFrame(0);
    scheduleRemaining();

    const tinImg = new Image();
    tinImg.decoding = 'async';
    tinImg.src = assetUrl('frames/feat-cross-section.webp');
    tinImg.onload = () => {
      if (!active) return;
      tinImgRef.current = tinImg;
      setLoadedTick((t) => t + 1);
    };

    return () => {
      active = false;
      if (idleId !== null && 'cancelIdleCallback' in window) {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, []);

  // Draw current transparent WebP frame capped at 2x DPR (no baked background square)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, Math.round(rect.width * dpr));
    const height = Math.max(300, Math.round(rect.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    ctx.clearRect(0, 0, width, height);

    if (finishMode === 'tin') {
      const tinImg = tinImgRef.current;
      if (tinImg && tinImg.complete && tinImg.naturalWidth > 0) {
        ctx.drawImage(tinImg, 0, 0, width, height);
        return;
      }
    }

    const targetIdx = Math.min(TOTAL_FRAMES - 1, Math.floor(scrollProgress * (TOTAL_FRAMES - 1)));
    let chosen: HTMLImageElement | null = framesRef.current[targetIdx];
    if (!chosen) {
      for (let back = targetIdx - 1; back >= 0; back -= 1) {
        if (framesRef.current[back]?.complete) {
          chosen = framesRef.current[back];
          break;
        }
      }
    }

    if (chosen && chosen.complete && chosen.naturalWidth > 0) {
      ctx.drawImage(chosen, 0, 0, width, height);
      return;
    }

    drawFallbackNotice(ctx, width, height, scrollProgress, theme === 'dark');
  }, [scrollProgress, finishMode, theme, loadedTick]);

  return (
    <section
      id="anatomy"
      ref={containerRef}
      className="border-b border-border bg-canvas py-16 md:py-24"
    >
      <div className="mx-auto w-full max-w-[1200px] px-4 md:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-ink-primary md:text-3xl">
              Five-part brass assembly built to hold heat and last decades.
            </h2>
            <p className="mt-2 max-w-[600px] text-base text-ink-secondary">
              Scroll to separate the five cylindrical sub-assemblies along the vertical axis.
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="Inspect finish mode"
            className="inline-flex self-start rounded-[4px] border border-border-strong bg-surface p-1"
          >
            {(
              [
                { id: 'brass', label: 'Raw Brushed Brass' },
                { id: 'tin', label: 'Tin Cross-Section' },
              ] as const
            ).map((opt) => {
              const active = finishMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setFinishMode(opt.id)}
                  className={`h-9 rounded-[4px] border px-3 text-sm font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'border-[1.5px] border-action-upi bg-action-tint text-action-upi'
                      : 'border-transparent text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Sticky Canvas Scrub (transparent WebP over theme surface with subtle grounding shadow) */}
          <div className="lg:sticky lg:top-20 lg:col-span-6">
            <canvas
              ref={canvasRef}
              aria-label="Interactive five-part brass coffee brewer exploded view"
              className="aspect-square w-full rounded-[8px] border border-border bg-surface [filter:drop-shadow(0_16px_26px_rgba(20,29,24,0.12))]"
            />
          </div>

          {/* 6 Distinct Feature + Benefit + 1:1 Crop pairs */}
          <motion.div
            style={{ y: labelParallaxY }}
            className="grid gap-6 sm:grid-cols-2 lg:col-span-6"
          >
            {ANATOMY_FEATURES.map((feature) => (
              <div
                key={feature.name}
                className="flex flex-col border-b border-border pb-5"
              >
                <div className="aspect-square w-full overflow-hidden rounded-[8px] border border-border bg-surface">
                  <img
                    src={feature.img}
                    alt={feature.alt}
                    width={1024}
                    height={1024}
                    loading="lazy"
                    className="h-full w-full object-contain p-3 [filter:drop-shadow(0_10px_18px_rgba(20,29,24,0.12))]"
                  />
                </div>
                <h3 className="mt-3 text-base font-semibold text-ink-primary">
                  {feature.name}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  {feature.benefit}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
