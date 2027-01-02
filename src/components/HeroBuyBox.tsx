import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, MapPin, X } from 'lucide-react';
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
  onVerifiedPincode: (pin: string) => void;
  onBuyUpi: (variantId: VariantId) => void;
  onBuyCod: (variantId: VariantId) => void;
}

const SPECIMEN_PLATES = {
  elevation: {
    src: assetUrl('frames/hero-assembled.webp'),
    alt: 'Semb No. 1 spun brass filter coffee brewer assembled elevation',
    caption: 'Full elevation',
    metric: '17 cm height',
  },
  plunger: {
    src: assetUrl('frames/thumb-plunger.webp'),
    alt: 'Turned brass plunger stem and 0.8 mm perforated press disc detail',
    caption: 'Internal press assembly',
    metric: '0.8 mm grid',
  },
} as const;

export function HeroBuyBox({
  selectedVariant,
  onSelectVariant,
  onVerifiedPincode,
  onBuyUpi,
  onBuyCod,
}: HeroBuyBoxProps) {
  const [pincode, setPincode] = useState('');
  const [pinLoading, setPinLoading] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinShakeKey, setPinShakeKey] = useState(0);
  const [pinResult, setPinResult] = useState<PincodeLookupResult | null>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  const primaryCtaRef = useRef<HTMLButtonElement>(null);
  const lookupTimerRef = useRef<number | null>(null);

  const variant = getVariant(selectedVariant);
  const upiPrice = variant.mrp - variant.upiDiscount;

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

    // Doherty threshold (< 400ms) skeleton reveal
    lookupTimerRef.current = window.setTimeout(() => {
      setPinLoading(false);
      setPinResult(immediate);
      onVerifiedPincode(immediate.pincode);
    }, 240);
  };

  const clearPincode = () => {
    setPincode('');
    setPinError(null);
    setPinResult(null);
    setPinLoading(false);
  };

  return (
    <section
      id="buy-box"
      aria-label="Purchase Semb No. 1 Brass Brewer"
      className="border-b border-[#1C140E]/25 bg-[#EFE8DA] text-[#1C140E]"
      style={{ fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif' }}
    >
      {/* Top editorial headline band */}
      <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 items-end gap-4 px-6 pt-8 pb-6 md:px-12 md:pt-12 md:pb-8 lg:grid-cols-12 lg:gap-12 2xl:px-[96px]">
        <h2 className="text-[28px] leading-[1.08] font-normal tracking-[-0.02em] text-[#1C140E] sm:text-[34px] md:text-[42px] lg:col-span-8 2xl:text-[52px]">
          Heavy-gauge brass filter coffee with zero hidden checkout fees.
        </h2>

        <p className="max-w-[40ch] text-[14px] leading-[1.52] text-[#4F4236] md:text-[15px] lg:col-span-4">
          <span className="num-code mb-1.5 block text-[12px] font-medium text-[#7A5B2B]">
            {sembData.brand.skuPrefix}-{selectedVariant.toUpperCase()}
          </span>
          Spun 1.4 mm solid brass with hand-tinned kalai food-contact chambers,
          7-day unused returns, and 10-year weld warranty.
        </p>
      </div>

      {/* Paired contact-sheet specimen plates (compact side-by-side even on 390px mobile) */}
      <div className="grid grid-cols-2 border-t border-[#1C140E]/25 bg-[#E3D9C4] md:grid-cols-5">
        <figure className="relative m-0 flex min-h-[195px] flex-col items-center justify-center px-3 pt-5 pb-9 md:col-span-3 md:min-h-[410px] md:px-10 md:pt-9 md:pb-12">
          <img
            src={SPECIMEN_PLATES.elevation.src}
            alt={SPECIMEN_PLATES.elevation.alt}
            width={1200}
            height={1200}
            loading="lazy"
            className="h-auto max-h-[155px] w-full object-contain mix-blend-multiply md:max-h-[340px]"
          />
          <figcaption className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between font-mono text-[10px] text-[#665647] md:right-6 md:bottom-3.5 md:left-6 md:text-[11px]">
            <span>{SPECIMEN_PLATES.elevation.caption}</span>
            <span className="num-price">{SPECIMEN_PLATES.elevation.metric}</span>
          </figcaption>
        </figure>

        <figure className="relative m-0 flex min-h-[195px] flex-col items-center justify-center border-l border-[#1C140E]/25 px-3 pt-5 pb-9 md:col-span-2 md:min-h-[410px] md:px-10 md:pt-9 md:pb-12">
          <img
            src={SPECIMEN_PLATES.plunger.src}
            alt={SPECIMEN_PLATES.plunger.alt}
            width={1200}
            height={1200}
            loading="lazy"
            className="h-auto max-h-[155px] w-full object-contain mix-blend-multiply md:max-h-[340px]"
          />
          <figcaption className="absolute right-3 bottom-2.5 left-3 flex items-center justify-between font-mono text-[10px] text-[#665647] md:right-6 md:bottom-3.5 md:left-6 md:text-[11px]">
            <span className="truncate pr-1">{SPECIMEN_PLATES.plunger.caption}</span>
            <span className="num-price shrink-0">{SPECIMEN_PLATES.plunger.metric}</span>
          </figcaption>
        </figure>
      </div>

      {/* Bottom-docked horizontal purchase strip */}
      <div className="border-t border-[#1C140E] bg-[#EFE8DA] py-5 md:py-6">
        <div className="mx-auto w-full max-w-[1360px] px-6 md:px-12 2xl:px-[96px]">
          <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-[auto_1fr_auto] lg:gap-8">
            {/* Price block with odometer transition */}
            <div className="flex flex-wrap items-baseline gap-3">
              <div className="relative h-9 overflow-hidden md:h-10" aria-live="polite">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={upiPrice}
                    initial={{ y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -18, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="num-price block text-[32px] leading-none font-medium tracking-[-0.02em] text-[#1C140E] md:text-[36px]"
                  >
                    {formatINR(upiPrice)}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="num-price text-[15px] text-[#665647] line-through">
                {formatINR(variant.mrp)}
              </span>
              <span className="text-[12px] font-medium text-[#7A5B2B]">
                Save {formatINR(variant.upiDiscount)} on UPI
              </span>
            </div>

            {/* Capacity toggle + inline pincode check */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="radiogroup"
                aria-label="Select brewer capacity"
                className="inline-grid w-full grid-cols-2 overflow-hidden rounded-[4px] border border-[#1C140E]/30 sm:w-auto"
              >
                {sembData.variants.map((item, idx) => {
                  const active = item.id === selectedVariant;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => onSelectVariant(item.id as VariantId)}
                      className={`h-11 px-4 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#7A5B2B] ${
                        idx > 0 ? 'border-l border-[#1C140E]/15' : ''
                      } ${
                        active
                          ? 'bg-[#1C140E] text-[#EFE8DA]'
                          : 'bg-transparent text-[#4F4236] hover:text-[#1C140E]'
                      }`}
                    >
                      {item.label} ({item.weightGrams} g)
                    </button>
                  );
                })}
              </div>

              <form
                onSubmit={handlePincodeSubmit}
                noValidate
                className="flex w-full min-w-[200px] flex-1 gap-1.5 sm:max-w-[260px]"
              >
                <motion.div
                  key={pinShakeKey}
                  animate={
                    pinShakeKey > 0 && pinError
                      ? { x: [0, -6, 5, -3, 1, 0] }
                      : { x: 0 }
                  }
                  transition={{ duration: 0.32, ease: 'easeOut' }}
                  className="relative flex-1"
                >
                  <MapPin
                    className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#665647]"
                    aria-hidden="true"
                  />
                  <input
                    id="hero-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="postal-code"
                    placeholder="Pincode e.g. 560001"
                    aria-label="Check delivery ETA by pincode"
                    value={pincode}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setPincode(digits);
                      if (pinError) setPinError(null);
                    }}
                    className={`num-code h-11 w-full rounded-[4px] border bg-[#FFFCF5]/60 pr-9 pl-8 text-[13px] text-[#1C140E] placeholder:text-[#665647] focus-visible:outline-2 focus-visible:outline-[#7A5B2B] ${
                      pinError ? 'border-[#8F2D22]' : 'border-[#1C140E]/30'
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
                        className="absolute top-1/2 right-0 inline-flex h-11 w-9 -translate-y-1/2 items-center justify-center rounded-[4px] text-[#665647] hover:text-[#1C140E]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </motion.div>
                <button
                  type="submit"
                  className="h-11 rounded-[4px] border border-[#1C140E]/30 bg-transparent px-3.5 text-[13px] font-medium text-[#1C140E] whitespace-nowrap transition-colors hover:bg-[#1C140E]/5 focus-visible:outline-2 focus-visible:outline-[#7A5B2B]"
                >
                  ETA
                </button>
              </form>
            </div>

            {/* Primary CTA + upfront COD fee disclosure */}
            <div className="flex flex-col items-stretch gap-1.5 lg:items-end">
              <button
                ref={primaryCtaRef}
                type="button"
                onClick={() => onBuyUpi(selectedVariant)}
                className="num-price h-12 rounded-[8px] bg-[#7A5B2B] px-7 text-[15px] font-medium text-[#EFE8DA] whitespace-nowrap transition-colors hover:bg-[#634820] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C140E]"
              >
                Buy with UPI — {formatINR(upiPrice)}
              </button>
              <button
                type="button"
                onClick={() => onBuyCod(selectedVariant)}
                className="text-center text-[12px] font-medium text-[#4F4236] underline decoration-[#B8914A] underline-offset-4 whitespace-nowrap hover:text-[#1C140E] lg:text-right"
              >
                Or Cash on Delivery (+{formatINR(variant.codFee)} upfront)
              </button>
            </div>
          </div>

          {/* Live pincode feedback row */}
          <div className="mt-2 min-h-[20px]" aria-live="polite">
            <AnimatePresence mode="wait">
              {pinLoading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-4 w-52 rounded-[4px] bg-[#1C140E]/10"
                  aria-label="Checking delivery availability"
                />
              )}
              {!pinLoading && pinError && (
                <motion.p
                  key="error"
                  initial={{ opacity: 0, y: -2 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-1.5 text-[13px] font-medium text-[#8F2D22]"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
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
                  className="flex items-center gap-1.5 text-[13px] text-[#2D5A3E]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="num-code">{pinResult.pincode}</span> {pinResult.city}:
                    estimated delivery in {pinResult.etaDays} (COD available).
                  </span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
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
            className="fixed right-0 bottom-0 left-0 z-30 border-t border-[#1C140E]/20 bg-[#EFE8DA]/95 px-4 py-3 backdrop-blur-sm md:hidden"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-[#665647]">{variant.label} brass brewer</p>
                <p className="num-price text-[16px] font-medium text-[#1C140E]">
                  {formatINR(upiPrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onBuyUpi(selectedVariant)}
                className="h-11 rounded-[8px] bg-[#7A5B2B] px-5 text-[14px] font-medium text-[#EFE8DA] whitespace-nowrap"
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
