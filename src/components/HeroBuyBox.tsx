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
      {/* Clean empty dark espresso limewash plaster & travertine plinth stage for the live 3D brewer */}
      <div className="relative min-h-[100svh] w-full overflow-hidden">
        <img
          src={assetUrl('assets/buy-box-bg.webp')}
          alt=""
          width={1344}
          height={756}
          loading="lazy"
          decoding="async"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
        />

        {/* Soft left-edge scrim keeping parchment typography razor-sharp over the limewash wall */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(90deg, rgba(22, 16, 12, 0.86) 0%, rgba(22, 16, 12, 0.56) 44%, rgba(22, 16, 12, 0.12) 68%, rgba(22, 16, 12, 0.02) 100%)',
          }}
        />

        {/* Foreground content (z-30 sits cleanly above the z-20 persistent 3D <Canvas>) */}
        <div className="relative z-30 mx-auto flex min-h-[100svh] w-full max-w-[1440px] flex-col justify-center px-6 pt-24 pb-16 md:px-12 2xl:px-[88px]">
          {/* Left editorial buy column — zero eyebrow, zero pipe-separated micro-specs, unified Nippo typography */}
          <div className="max-w-[600px] lg:w-[46vw] lg:max-w-[640px]">
            <h2 className="text-[38px] leading-[1.06] font-medium tracking-[-0.025em] text-[#F5EFE4] sm:text-[46px] md:text-[52px]">
              Heavy-gauge brass filter coffee with zero hidden checkout fees.
            </h2>
            <p className="mt-5 max-w-[46ch] text-[15.5px] leading-[1.6] text-[#D8CEC0]">
              Spun 1.4 mm solid brass with a hand-tinned kalai interior and a{' '}
              <span className="whitespace-nowrap">10-year</span> weld warranty.
            </p>

            {/* Clean 2-row architectural purchase grid */}
            <div className="mt-9 flex flex-col gap-6">
              {/* Row 1: Price + Size toggles + Transparent Pincode input (shared 44px height & sub-baseline) */}
              <div className="flex flex-wrap items-start gap-5">
                {/* Price readout */}
                <div className="flex flex-col pr-2 lg:border-r lg:border-[#C8B598]/22 lg:pr-5">
                  <div className="relative flex h-[44px] items-center overflow-hidden" aria-live="polite">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={upiPrice}
                        initial={{ y: 14, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -14, opacity: 0 }}
                        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                        className="num-price block text-[30px] leading-none font-medium tracking-[-0.02em] text-[#F5EFE4]"
                      >
                        {formatINR(upiPrice)}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <span className="mt-1.5 text-[12px] leading-none text-[#C8B598]/85">
                    Save {formatINR(variant.upiDiscount)} on UPI
                  </span>
                </div>

                {/* Size toggles — Option C open dot-indicator radios with gliding spring dot */}
                <div
                  role="radiogroup"
                  aria-label="Select brewer capacity"
                  className="flex h-[44px] items-center gap-6"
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
                        className={`group inline-flex items-center gap-2.5 text-[15.5px] whitespace-nowrap transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C8B598] ${
                          active
                            ? 'font-semibold text-[#F5EFE4]'
                            : 'font-medium text-[#C8B598]/80 hover:text-[#F5EFE4]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`relative flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            active
                              ? 'border-[#C8B598]'
                              : 'border-[#C8B598]/50 group-hover:border-[#C8B598]/85'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="buy-box-size-dot"
                              transition={{ type: 'spring', stiffness: 180, damping: 28, mass: 0.9 }}
                              className="h-2 w-2 rounded-full bg-[#C8B598]"
                            />
                          )}
                        </span>
                        <span>
                          {item.label}
                          <span className="num-price ml-1.5 text-[13.5px] font-medium opacity-80">
                            ({item.weightGrams} g)
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Rounded translucent pincode pill + ETA directly beneath */}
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
                      className={`num-code h-[44px] w-[144px] rounded-full border bg-transparent pr-9 pl-4.5 text-[13.5px] text-[#F5EFE4] placeholder:text-[#C8B598]/60 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:border-[#C8B598] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8B598]/25 ${
                        pinError ? 'border-[#D97A6C]' : 'border-[#C8B598]/38 hover:border-[#C8B598]/65'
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
                          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute top-1/2 right-1.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#C8B598] transition-colors duration-400 hover:bg-[#C8B598]/15 hover:text-[#F5EFE4]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  <div className="mt-1.5 min-h-[14px] pl-2 leading-none" aria-live="polite">
                    {pinLoading && (
                      <span className="text-[12px] text-[#C8B598]">Checking…</span>
                    )}
                    {!pinLoading && pinError && (
                      <span className="flex items-center gap-1 text-[12px] text-[#F2A496]">
                        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{pinError}</span>
                      </span>
                    )}
                    {!pinLoading && pinResult && (
                      <span className="flex items-center gap-1 text-[12px] text-[#C8B598]">
                        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>Delivers in {pinResult.etaDays}</span>
                      </span>
                    )}
                    {!pinLoading && !pinError && !pinResult && (
                      <button
                        type="submit"
                        className="text-left text-[12px] text-[#C8B598]/85 transition-colors hover:text-[#F5EFE4]"
                      >
                        Delivers in 3–5 days
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Row 2: Premium rounded ghost pill with liquid parchment fill sweep + tactile press */}
              <div className="flex flex-wrap items-center gap-6">
                <motion.button
                  ref={primaryCtaRef}
                  type="button"
                  whileHover={{ y: -1.5 }}
                  whileTap={{ scale: 0.975 }}
                  transition={{ type: 'spring', stiffness: 190, damping: 26, mass: 0.8 }}
                  onClick={() => onBuyUpi(selectedVariant)}
                  className="group num-price relative h-[48px] overflow-hidden rounded-full border border-[#C8B598] bg-transparent px-8 text-[14px] leading-none font-medium text-[#F5EFE4] whitespace-nowrap shadow-[inset_0_1px_0_rgba(245,239,228,0.14)] transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#C8B598]"
                >
                  {/* Slow, silky GPU-accelerated warm parchment sweep fill on hover */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 origin-left scale-x-0 rounded-full bg-[#F5EFE4] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  />
                  <span className="relative z-10 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[#1C140E]">
                    Buy with UPI — {formatINR(upiPrice)}
                  </span>
                </motion.button>
                <button
                  type="button"
                  onClick={() => onBuyCod(selectedVariant)}
                  className="relative pb-0.5 text-[12.5px] text-[#D8CEC0]/85 whitespace-nowrap transition-colors duration-500 hover:text-[#F5EFE4] after:absolute after:right-0 after:bottom-0 after:left-0 after:h-px after:origin-left after:scale-x-0 after:bg-[#C8B598]/70 after:transition-transform after:duration-500 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:after:scale-x-100"
                >
                  Or Cash on Delivery (+{formatINR(variant.codFee)} upfront)
                </button>
              </div>
            </div>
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
