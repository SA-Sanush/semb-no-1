import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, MapPin, ShieldCheck, Truck, X } from 'lucide-react';
import sembData from '../data/sembData.json';
import { assetUrl } from '../lib/assetUrl';
import {
  formatINR,
  getVariant,
  lookupPincode,
  type PincodeLookupResult,
  type VariantId,
} from '../lib/pricing';

interface HeroBuyBoxProps {
  selectedVariant: VariantId;
  onSelectVariant: (id: VariantId) => void;
  onBuyUpi: () => void;
  onBuyCod: () => void;
}

const THUMBNAILS = [
  {
    id: 'assembled',
    label: 'Assembled',
    src: assetUrl('frames/hero-assembled.webp'),
    alt: 'Semb No. 1 spun brass filter coffee brewer assembled elevation',
  },
  {
    id: 'plunger',
    label: 'Plunger',
    src: assetUrl('frames/thumb-plunger.webp'),
    alt: 'Brass plunger stem and 0.8 mm perforated press disc detail',
  },
  {
    id: 'base',
    label: 'Filter Base',
    src: assetUrl('frames/thumb-filter-base.webp'),
    alt: 'Top-down view of the 0.8 mm precision-drilled concept perforation grid',
  },
  {
    id: 'tin',
    label: 'Tin Interior',
    src: assetUrl('frames/thumb-tin-interior.webp'),
    alt: 'Cutaway elevation showing 1.4 mm brass wall and hand-tinned kalai interior',
  },
] as const;

export function HeroBuyBox({
  selectedVariant,
  onSelectVariant,
  onBuyUpi,
  onBuyCod,
}: HeroBuyBoxProps) {
  const [activeThumb, setActiveThumb] = useState(0);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 35 });
  const [pincode, setPincode] = useState('');
  const [pinLoading, setPinLoading] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinShakeKey, setPinShakeKey] = useState(0);
  const [pinResult, setPinResult] = useState<PincodeLookupResult | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const primaryCtaRef = useRef<HTMLButtonElement>(null);
  const heroVisualRef = useRef<HTMLDivElement>(null);
  const lookupTimerRef = useRef<number | null>(null);

  const variant = getVariant(selectedVariant);
  const upiPrice = variant.mrp - variant.upiDiscount;
  const activeMedia = THUMBNAILS[activeThumb];

  useEffect(() => {
    const el = primaryCtaRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting);
      },
      { threshold: 0.1 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (lookupTimerRef.current !== null) {
        window.clearTimeout(lookupTimerRef.current);
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - py) * 5,
      rotateY: (px - 0.5) * 6,
      glareX: px * 100,
      glareY: py * 100,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 35 });
  };

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lookupTimerRef.current !== null) {
      window.clearTimeout(lookupTimerRef.current);
    }

    const immediate = lookupPincode(pincode);
    if ('error' in immediate) {
      setPinResult(null);
      setPinLoading(false);
      setPinError(immediate.error);
      setPinShakeKey((k) => k + 1);
      return;
    }

    setPinError(null);
    setPinLoading(true);
    setPinResult(null);

    // Doherty threshold (< 400ms) skeleton blur reveal
    lookupTimerRef.current = window.setTimeout(() => {
      setPinLoading(false);
      setPinResult(immediate);
    }, 240);
  };

  const clearPincode = () => {
    setPincode('');
    setPinError(null);
    setPinResult(null);
    setPinLoading(false);
  };

  return (
    <section className="border-b border-border bg-canvas">
      <div className="mx-auto grid min-h-[calc(100svh-56px)] w-full max-w-[1200px] items-center gap-8 px-4 py-8 md:px-8 md:py-10 lg:grid-cols-12 lg:gap-12">
        {/* Left gallery (60%) */}
        <div className="lg:col-span-7">
          <div
            ref={heroVisualRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            style={{ perspective: '1000px' }}
            className="w-full"
          >
            <div
              style={{
                transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                transition:
                  tilt.rotateX === 0 && tilt.rotateY === 0
                    ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'transform 90ms linear',
              }}
              className="mobile-hero-frame relative aspect-square w-full overflow-hidden rounded-[8px] border border-border bg-surface"
            >
              <img
                src={activeMedia.src}
                alt={activeMedia.alt}
                width={1200}
                height={1200}
                loading="eager"
                fetchPriority="high"
                className="h-full w-full object-contain p-4 [filter:drop-shadow(0_18px_28px_rgba(20,29,24,0.16))]"
              />
              {/* Soft pointer glare overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(249,251,250,0.22), transparent 52%)`,
                }}
              />
            </div>
          </div>

          <div
            className="mt-3 grid grid-cols-4 gap-2.5"
            role="tablist"
            aria-label="Product angle thumbnails"
          >
            {THUMBNAILS.map((thumb, idx) => {
              const selected = idx === activeThumb;
              return (
                <button
                  key={thumb.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveThumb(idx)}
                  className={`group overflow-hidden rounded-[4px] border bg-surface text-left transition-colors ${
                    selected
                      ? 'border-action-upi'
                      : 'border-border hover:border-border-strong'
                  }`}
                >
                  <div className="aspect-square w-full overflow-hidden">
                    <img
                      src={thumb.src}
                      alt={thumb.alt}
                      width={300}
                      height={300}
                      loading="lazy"
                      className="h-full w-full object-contain p-1.5"
                    />
                  </div>
                  <span
                    className={`block truncate px-2 py-1.5 text-xs font-medium ${
                      selected ? 'text-action-upi' : 'text-ink-secondary'
                    }`}
                  >
                    {thumb.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right buy box (40%, shared left alignment edge) */}
        <div className="flex flex-col items-start lg:col-span-5">
          <span className="num-code text-xs font-medium text-ink-muted">
            SKU {sembData.brand.skuPrefix}-{selectedVariant.toUpperCase()}
          </span>

          <h1 className="mt-2.5 text-3xl font-semibold leading-[1.12] tracking-tight text-ink-primary md:text-4xl">
            Thick brass filter coffee without dent-prone tins or COD headaches.
          </h1>

          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            1.4 mm spun brass, tin-lined interior, upfront pricing before you tap buy.
          </p>

          {/* Segmented variant toggle with layoutId */}
          <div className="mt-6 w-full">
            <span className="block text-sm font-medium text-ink-primary">Capacity</span>
            <div
              role="radiogroup"
              aria-label="Select brewer capacity"
              className="mt-2 grid grid-cols-2 gap-1 rounded-[4px] border border-border-strong bg-surface p-1"
            >
              {sembData.variants.map((item) => {
                const active = item.id === selectedVariant;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSelectVariant(item.id as VariantId)}
                    className="relative h-10 rounded-[4px] text-sm font-medium whitespace-nowrap"
                  >
                    {active && (
                      <motion.span
                        layoutId="variant-active-pill"
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0 rounded-[4px] bg-canvas shadow-xs"
                      />
                    )}
                    <span
                      className={`relative z-10 ${
                        active ? 'text-ink-primary' : 'text-ink-secondary'
                      }`}
                    >
                      {item.label} ({item.weightGrams} g)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Odometer price display */}
          <div className="mt-6 flex items-baseline gap-3">
            <div className="relative h-10 overflow-hidden" aria-live="polite">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={upiPrice}
                  initial={{ y: 18, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -18, opacity: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="num-price block text-3xl font-semibold tracking-tight text-ink-primary"
                >
                  {formatINR(upiPrice)}
                </motion.span>
              </AnimatePresence>
            </div>
            <span className="num-price text-base text-ink-muted line-through">
              {formatINR(variant.mrp)}
            </span>
            <span className="rounded-[4px] bg-action-tint px-2 py-0.5 text-xs font-medium text-action-upi">
              Save {formatINR(variant.upiDiscount)} on UPI
            </span>
          </div>

          {/* Inline 6-digit pincode checker */}
          <form onSubmit={handlePincodeSubmit} noValidate className="mt-6 w-full">
            <label htmlFor="hero-pincode" className="block text-sm font-medium text-ink-primary">
              Check delivery ETA by pincode
            </label>
            <div className="mt-2 flex gap-2">
              <motion.div
                key={pinShakeKey}
                animate={
                  pinShakeKey > 0 && pinError
                    ? { x: [0, -7, 6, -4, 2, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.34, ease: 'easeOut' }}
                className="relative flex-1"
              >
                <MapPin
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  id="hero-pincode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="postal-code"
                  placeholder="e.g. 560001"
                  value={pincode}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                    setPincode(digits);
                    if (pinError) setPinError(null);
                  }}
                  className={`num-code h-11 w-full rounded-[4px] border bg-canvas pr-9 pl-9 text-sm text-ink-primary placeholder:text-ink-muted ${
                    pinError ? 'border-semantic-err' : 'border-border-strong'
                  }`}
                />
                <AnimatePresence>
                  {pincode.length > 0 && (
                    <motion.button
                      type="button"
                      onClick={clearPincode}
                      aria-label="Clear pincode"
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.14 }}
                      className="absolute top-1/2 right-2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[4px] text-ink-muted hover:bg-surface-hover hover:text-ink-primary"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.div>

              <button
                type="submit"
                className="h-11 rounded-[4px] border border-border-strong bg-surface px-4 text-sm font-medium text-ink-primary hover:bg-surface-hover whitespace-nowrap"
              >
                Check
              </button>
            </div>

            <div className="mt-2 min-h-[24px]" aria-live="polite">
              <AnimatePresence mode="wait">
                {pinLoading && (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-5 w-56 rounded-[4px] bg-surface"
                    aria-label="Checking delivery availability"
                  />
                )}
                {!pinLoading && pinError && (
                  <motion.p
                    key="error"
                    initial={{ opacity: 0, y: -2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-1.5 text-sm font-medium text-semantic-err"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{pinError}</span>
                  </motion.p>
                )}
                {!pinLoading && pinResult && (
                  <motion.p
                    key="result"
                    initial={{ opacity: 0, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="flex items-center gap-1.5 text-sm text-action-upi"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      <span className="num-code">{pinResult.pincode}</span> {pinResult.city}:
                      estimated delivery in {pinResult.etaDays} (COD available).
                    </span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </form>

          {/* Primary CTA (Hick's Law + Fitts's Law >= 48px) */}
          <button
            ref={primaryCtaRef}
            type="button"
            onClick={onBuyUpi}
            className="cta-primary mt-4 w-full px-6 text-base font-medium"
          >
            Buy with UPI — {formatINR(upiPrice)}
          </button>

          {/* Text-aligned secondary link */}
          <button
            type="button"
            onClick={onBuyCod}
            className="mt-3 text-left text-sm font-medium text-ink-secondary underline decoration-border-strong underline-offset-4 hover:text-ink-primary whitespace-nowrap"
          >
            Or Cash on Delivery (+{formatINR(variant.codFee)} handling fee)
          </button>

          {/* 3 plain trust notes */}
          <ul className="mt-6 grid w-full grid-cols-1 gap-2 border-t border-border pt-4 text-sm text-ink-secondary sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-action-upi" aria-hidden="true" />
              <span>7-day returns</span>
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-action-upi" aria-hidden="true" />
              <span>10-year weld warranty</span>
            </li>
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-action-upi" aria-hidden="true" />
              <span>Dispatches in 24h</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Sticky mobile bottom bar (IntersectionObserver gated) */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: 76, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 76, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-0 bottom-0 left-0 z-30 border-t border-border bg-canvas/95 px-4 py-3 backdrop-blur-sm md:hidden"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-ink-muted">{variant.label} brass brewer</p>
                <p className="num-price text-base font-semibold text-ink-primary">
                  {formatINR(upiPrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={onBuyUpi}
                className="cta-primary px-5 text-sm font-medium"
              >
                Buy with UPI
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
