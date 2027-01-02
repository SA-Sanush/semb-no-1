import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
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

    // Doherty threshold (< 400ms) inline feedback
    lookupTimerRef.current = window.setTimeout(() => {
      setPinLoading(false);
      setPinResult(immediate);
      onVerifiedPincode(immediate.pincode);
    }, 220);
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
      className="relative w-full overflow-x-clip bg-[#1D1510] text-[#F5EFE4]"
      style={{ fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif' }}
    >
      {/* Full-bleed dark espresso limewash plaster & travertine plinth stage */}
      <div className="relative min-h-[640px] w-full overflow-hidden md:min-h-[680px] 2xl:min-h-[760px]">
        <img
          src={assetUrl('assets/buy-box-stage.webp')}
          alt="Assembled Semb No. 1 spun brass filter coffee brewer alongside the exploded lid, perforated disc, and upper chamber on a travertine plinth"
          width={1344}
          height={756}
          loading="lazy"
          decoding="async"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Soft left-edge scrim keeping parchment typography razor-sharp over the limewash wall */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(22, 16, 12, 0.86) 0%, rgba(22, 16, 12, 0.62) 42%, rgba(22, 16, 12, 0.14) 68%, rgba(22, 16, 12, 0.05) 100%)',
          }}
        />

        {/* Foreground content */}
        <div className="relative z-10 mx-auto flex min-h-[640px] w-full max-w-[1440px] flex-col justify-between px-6 pt-20 pb-10 md:min-h-[680px] md:px-12 md:pt-24 md:pb-12 2xl:min-h-[760px] 2xl:px-[88px]">
          {/* Left editorial buy column */}
          <div className="my-auto max-w-[660px]">
            <p className="num-code text-[12px] tracking-[0.16em] text-[#C8B598] uppercase">
              SMB-01 — Morning Decoction
            </p>
            <h2
              className="mt-3 text-[36px] leading-[1.08] font-normal tracking-[-0.02em] text-[#F5EFE4] sm:text-[44px] md:text-[52px]"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              Heavy-gauge brass filter coffee with zero hidden checkout fees.
            </h2>
            <p className="mt-4 max-w-[44ch] text-[15px] leading-[1.58] text-[#D8CEC0]">
              Spun 1.4 mm solid brass with hand-tinned kalai interior. 10-year
              weld warranty.
            </p>

            {/* Compact horizontal purchase bar (open — zero heavy outer card) */}
            <div className="mt-10 flex flex-wrap items-start gap-x-5 gap-y-4">
              {/* Price readout */}
              <div className="flex flex-col justify-center pr-3 lg:border-r lg:border-[#C8B598]/22 lg:pr-6">
                <div className="relative h-9 overflow-hidden" aria-live="polite">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={upiPrice}
                      initial={{ y: 14, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -14, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="num-price block text-[30px] leading-none font-medium tracking-[-0.02em] text-[#F5EFE4]"
                    >
                      {formatINR(upiPrice)}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <span className="mt-1 text-[12px] text-[#C8B598]">
                  Save {formatINR(variant.upiDiscount)} on UPI
                </span>
              </div>

              {/* Size toggles */}
              <div
                role="radiogroup"
                aria-label="Select brewer capacity"
                className="flex items-center gap-2"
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
                      className={`flex h-12 flex-col items-center justify-center rounded-[6px] border px-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8B598] ${
                        active
                          ? 'border-[#C8B598] bg-[#8C6F47]/42 text-[#F5EFE4]'
                          : 'border-[#C8B598]/32 bg-[#1D1510]/35 text-[#D8CEC0] hover:border-[#C8B598]/65 hover:text-[#F5EFE4]'
                      }`}
                    >
                      <span className="text-[13px] leading-none font-medium whitespace-nowrap">
                        {item.label}
                      </span>
                      <span className="num-price mt-0.5 text-[11px] leading-none opacity-80">
                        ({item.weightGrams} g)
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Pincode input + ETA directly beneath */}
              <form
                onSubmit={handlePincodeSubmit}
                noValidate
                className="flex flex-col"
              >
                <motion.div
                  key={pinShakeKey}
                  animate={
                    pinShakeKey > 0 && pinError
                      ? { x: [0, -5, 4, -2, 0] }
                      : { x: 0 }
                  }
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  className="relative flex items-center"
                >
                  <input
                    id="hero-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="postal-code"
                    placeholder="560001"
                    aria-label="Check delivery ETA by pincode"
                    value={pincode}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                      setPincode(digits);
                      if (pinError) setPinError(null);
                    }}
                    className={`num-code h-12 w-[144px] rounded-[6px] border bg-[#1D1510]/45 pr-8 pl-3.5 text-[13.5px] text-[#F5EFE4] placeholder:text-[#C8B598]/65 focus-visible:outline-2 focus-visible:outline-[#C8B598] ${
                      pinError ? 'border-[#D97A6C]' : 'border-[#C8B598]/38'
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
                        className="absolute top-1/2 right-1 inline-flex h-8 w-7 -translate-y-1/2 items-center justify-center rounded-[4px] text-[#C8B598] hover:text-[#F5EFE4]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </motion.div>

                <div className="mt-1.5 min-h-[16px]" aria-live="polite">
                  {pinLoading && (
                    <span className="text-[11.5px] text-[#C8B598]">Checking…</span>
                  )}
                  {!pinLoading && pinError && (
                    <span className="flex items-center gap-1 text-[11.5px] text-[#F2A496]">
                      <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{pinError}</span>
                    </span>
                  )}
                  {!pinLoading && pinResult && (
                    <span className="flex items-center gap-1 text-[11.5px] text-[#C8B598]">
                      <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>Delivers in {pinResult.etaDays}</span>
                    </span>
                  )}
                  {!pinLoading && !pinError && !pinResult && (
                    <button
                      type="submit"
                      className="text-left text-[11.5px] text-[#D8CEC0]/85 hover:text-[#F5EFE4]"
                    >
                      Delivers in 3–5 days
                    </button>
                  )}
                </div>
              </form>

              {/* Brushed-brass primary CTA + upfront COD disclosure */}
              <div className="flex flex-col items-start">
                <button
                  ref={primaryCtaRef}
                  type="button"
                  onClick={() => onBuyUpi(selectedVariant)}
                  className="num-price h-12 rounded-[6px] bg-[#8C6F47] px-6 text-[14.5px] font-medium text-[#F5EFE4] whitespace-nowrap transition-colors hover:bg-[#A38457] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFE4]"
                >
                  Buy with UPI — {formatINR(upiPrice)}
                </button>
                <button
                  type="button"
                  onClick={() => onBuyCod(selectedVariant)}
                  className="mt-1.5 text-[11.5px] text-[#D8CEC0]/80 underline decoration-[#C8B598]/45 underline-offset-4 whitespace-nowrap hover:text-[#F5EFE4]"
                >
                  Or Cash on Delivery (+{formatINR(variant.codFee)} upfront)
                </button>
              </div>
            </div>
          </div>

          {/* Quiet micro-caption anchored beneath the right-side travertine ledge */}
          <div className="mt-12 flex justify-end">
            <p className="font-mono text-[11.5px] tracking-[0.04em] text-[#D8CEC0]/80">
              <span>1.4 mm Spun Brass</span>
              <span className="mx-3 text-[#C8B598]/60" aria-hidden="true">|</span>
              <span>0.8 mm Perforation Grid</span>
              <span className="mx-3 text-[#C8B598]/60" aria-hidden="true">|</span>
              <span>Turned Solid Brass Finial</span>
            </p>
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
            className="fixed right-0 bottom-0 left-0 z-30 border-t border-[#C8B598]/20 bg-[#1D1510]/95 px-4 py-3 backdrop-blur-sm md:hidden"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-[#C8B598]">{variant.label} brass brewer</p>
                <p className="num-price text-[16px] font-medium text-[#F5EFE4]">
                  {formatINR(upiPrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onBuyUpi(selectedVariant)}
                className="h-11 rounded-[6px] bg-[#8C6F47] px-5 text-[14px] font-medium text-[#F5EFE4] whitespace-nowrap hover:bg-[#A38457]"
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
