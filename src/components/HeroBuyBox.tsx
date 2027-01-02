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
          {/* Left editorial buy column */}
          <div className="max-w-[600px] lg:w-[46vw] lg:max-w-[640px]">
            <p className="num-code text-[12px] tracking-[0.12em] text-[#C8B598]/85 uppercase">
              SMB-01 — Morning Decoction
            </p>
            <h2
              className="mt-3 text-[36px] leading-[1.08] font-normal tracking-[-0.02em] text-[#F5EFE4] sm:text-[44px] md:text-[52px]"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              Heavy-gauge brass filter coffee with zero hidden checkout fees.
            </h2>
            <p className="mt-4 max-w-[42ch] text-[15px] leading-[1.6] text-[#D8CEC0]">
              Spun 1.4 mm solid brass with hand-tinned kalai interior.{' '}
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
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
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

                {/* Size toggles */}
                <div
                  role="radiogroup"
                  aria-label="Select brewer capacity"
                  className="flex items-start gap-2.5"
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
                        className={`flex h-[44px] items-center justify-center rounded-[2px] border px-4 text-[13px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8B598] ${
                          active
                            ? 'border-[#C8B598]/70 bg-[#8C6F47]/35 text-[#F5EFE4]'
                            : 'border-[#C8B598]/30 bg-transparent text-[#D8CEC0] hover:border-[#C8B598]/60 hover:text-[#F5EFE4]'
                        }`}
                      >
                        {item.label}
                        <span className="num-price ml-1.5 text-[11.5px] font-normal opacity-80">
                          ({item.weightGrams} g)
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Transparent pincode input + ETA directly beneath on matching sub-baseline */}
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
                      className={`num-code h-[44px] w-[144px] rounded-[2px] border bg-transparent pr-8 pl-3.5 text-[13.5px] text-[#F5EFE4] placeholder:text-[#C8B598]/60 focus-visible:outline-2 focus-visible:outline-[#C8B598] ${
                        pinError ? 'border-[#D97A6C]' : 'border-[#C8B598]/30'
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
                          className="absolute top-1/2 right-1 inline-flex h-8 w-7 -translate-y-1/2 items-center justify-center rounded-[2px] text-[#C8B598] hover:text-[#F5EFE4]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </motion.div>

                  <div className="mt-1.5 min-h-[14px] leading-none" aria-live="polite">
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
                        className="text-left text-[12px] text-[#C8B598]/85 hover:text-[#F5EFE4]"
                      >
                        Delivers in 3–5 days
                      </button>
                    )}
                  </div>
                </form>
              </div>

              {/* Row 2: Flush-left Primary CTA + calm COD note beside it */}
              <div className="flex flex-wrap items-center gap-5">
                <button
                  ref={primaryCtaRef}
                  type="button"
                  onClick={() => onBuyUpi(selectedVariant)}
                  className="num-price h-[44px] rounded-[2px] bg-[#8C6F47] px-6 py-3 text-[14px] leading-none font-medium text-[#F5EFE4] whitespace-nowrap transition-colors hover:bg-[#A38457] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5EFE4]"
                >
                  Buy with UPI — {formatINR(upiPrice)}
                </button>
                <button
                  type="button"
                  onClick={() => onBuyCod(selectedVariant)}
                  className="text-[12.5px] text-[#D8CEC0]/85 whitespace-nowrap transition-colors hover:text-[#F5EFE4]"
                >
                  Or Cash on Delivery (+{formatINR(variant.codFee)} upfront)
                </button>
              </div>
            </div>

            {/* Quiet spec strip placed cleanly beneath the left CTA block */}
            <p className="mt-8 font-mono text-[11.5px] tracking-[0.02em] text-[#C8B598]/85">
              <span>1.4 mm Spun Brass</span>
              <span className="mx-2.5 text-[#C8B598]/50" aria-hidden="true">|</span>
              <span>0.8 mm Perforation Grid</span>
              <span className="mx-2.5 text-[#C8B598]/50" aria-hidden="true">|</span>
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
