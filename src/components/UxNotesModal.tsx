import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MoveHorizontal, X } from 'lucide-react';
import sembData from '../data/sembData.json';
import { calculateContribution, formatINR } from '../lib/pricing';

interface UxNotesModalProps {
  open: boolean;
  onClose: () => void;
}

export function UxNotesModal({ open, onClose }: UxNotesModalProps) {
  const [splitPct, setSplitPct] = useState(50);
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const before = useMemo(
    () =>
      calculateContribution({
        ...sembData.simulatorDefaults,
        prepaidShare: 0.55,
        codRtoRate: 0.28,
        upiDiscount: 0,
        codFeeCharged: 0,
        waVerifyCost: 0,
      }),
    [],
  );

  const after = useMemo(
    () =>
      calculateContribution({
        ...sembData.simulatorDefaults,
        prepaidShare: 0.7,
        codRtoRate: 0.16,
        upiDiscount: 100,
        codFeeCharged: 49,
        waVerifyCost: 2,
      }),
    [],
  );

  const extraKept = after.totalContribution - before.totalContribution;

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(8, Math.min(92, raw));
    setSplitPct(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    updateSplitFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleSliderKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplitPct((v) => Math.max(8, v - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplitPct((v) => Math.min(92, v + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSplitPct(8);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSplitPct(92);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ux-notes-title"
          style={{
            fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1C140E]/65 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-h-[92svh] w-full max-w-[740px] overflow-y-auto rounded-[8px] border border-[#1C140E]/18 bg-[#F5F1E8] p-5 text-[#1C140E] md:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="ux-notes-title"
                  className="text-[22px] leading-[1.15] font-medium tracking-[-0.02em] text-[#1C140E] md:text-[26px]"
                >
                  Why paying with UPI saves you ₹100
                </h2>
                <p className="mt-1.5 text-[13.5px] leading-[1.5] text-[#4F4236]">
                  Drag the brass handle to compare pricing before and after our
                  ₹100 prepaid offer.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close pricing comparison modal"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#1C140E]/16 text-[#4F4236] transition-colors hover:bg-[#ECE6DA] hover:text-[#1C140E]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Interactive Before / After Split Curtain */}
            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="relative mt-6 h-[320px] select-none overflow-hidden rounded-[6px] border border-[#1C140E]/18 sm:h-[340px] cursor-ew-resize touch-none"
            >
              {/* Underlay: LEFT — Without UPI Offer (Warm Ivory Deep) */}
              <div className="absolute inset-0 flex flex-col justify-between bg-[#ECE6DA] p-6 text-[#1C140E] sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[12px] font-semibold text-[#5E5348]">
                      Without UPI offer
                    </p>
                    <p className="num-price mt-2 text-[40px] leading-none font-medium tracking-[-0.03em] text-[#1C140E] sm:text-[52px]">
                      {formatINR(2490)}
                    </p>
                    <p className="mt-2 text-[12.5px] text-[#5E5348]">
                      200 ml full MRP
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 text-[13px] sm:text-[13.5px]">
                  <div className="flex items-center justify-between border-b border-[#1C140E]/12 pb-2.5">
                    <span className="text-[#4F4236]">Returned parcels</span>
                    <strong className="num-price font-semibold text-[#A84432]">
                      {before.rtoCod} / 100
                    </strong>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#1C140E]/12 pb-2.5">
                    <span className="text-[#4F4236]">COD fee disclosure</span>
                    <span className="font-medium text-[#5E5348]">Hidden</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#4F4236]">Workshop keeps</span>
                    <strong className="num-price font-semibold text-[#1C140E]">
                      {formatINR(before.totalContribution)}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Overlay: RIGHT — With ₹100 UPI Offer (Deep Espresso) */}
              <div
                className="absolute inset-0 flex flex-col justify-between bg-[#1C140E] p-6 text-[#F5EFE4] sm:p-8"
                style={{
                  clipPath: `inset(0 0 0 ${splitPct}%)`,
                  transition: dragging ? 'none' : 'clip-path 380ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div className="flex items-start justify-end gap-4 text-right">
                  <div>
                    <p className="text-[12px] font-semibold text-[#C8B598]">
                      With ₹100 UPI offer
                    </p>
                    <p className="num-price mt-2 text-[40px] leading-none font-medium tracking-[-0.03em] text-[#C8B598] sm:text-[52px]">
                      {formatINR(2390)}
                    </p>
                    <p className="mt-2 text-[12.5px] text-[#D8CEC0]/80">
                      Free shipping included
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 text-[13px] sm:text-[13.5px]">
                  <div className="flex items-center justify-between border-b border-[#F5EFE4]/14 pb-2.5">
                    <span className="text-[#D8CEC0]/80">Returned parcels</span>
                    <strong className="num-price font-semibold text-[#C8B598]">
                      {after.rtoCod} / 100
                    </strong>
                  </div>
                  <div className="flex items-center justify-between border-b border-[#F5EFE4]/14 pb-2.5">
                    <span className="text-[#D8CEC0]/80">COD fee disclosure</span>
                    <strong className="num-price font-semibold text-[#F5EFE4]">
                      ₹49 upfront
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#D8CEC0]/80">Workshop keeps</span>
                    <strong className="num-price font-semibold text-[#F5EFE4]">
                      {formatINR(after.totalContribution)}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Vertical Brass Curtain Handle */}
              <div
                role="slider"
                tabIndex={0}
                aria-label="Compare before and after ₹100 UPI offer"
                aria-valuemin={8}
                aria-valuemax={92}
                aria-valuenow={Math.round(splitPct)}
                onKeyDown={handleSliderKeyDown}
                className="pointer-events-none absolute top-0 bottom-0 z-20 flex -translate-x-1/2 items-center justify-center focus-visible:outline-none"
                style={{
                  left: `${splitPct}%`,
                  transition: dragging ? 'none' : 'left 380ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                <div className="absolute top-0 bottom-0 w-[2px] bg-[#8C6F47]" />
                <div className="relative flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-[#F5F1E8] bg-[#8C6F47] text-[#F5EFE4] shadow-[0_4px_14px_rgba(28,20,14,0.3)]">
                  <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
            </div>

            {/* Quick view snap buttons */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(
                  [
                    { label: 'Show before', value: 88 },
                    { label: 'Split view', value: 50 },
                    { label: 'Show after', value: 12 },
                  ] as const
                ).map((snap) => {
                  const active = Math.abs(splitPct - snap.value) < 6;
                  return (
                    <button
                      key={snap.label}
                      type="button"
                      onClick={() => setSplitPct(snap.value)}
                      className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                        active
                          ? 'bg-[#1C140E] text-[#F5EFE4]'
                          : 'bg-[#ECE6DA] text-[#4F4236] hover:bg-[#E1D8C8] hover:text-[#1C140E]'
                      }`}
                    >
                      {snap.label}
                    </button>
                  );
                })}
              </div>

              <p className="num-price text-[13px] font-medium text-[#7A5B2B]">
                {extraKept >= 0 ? '+' : ''}
                {formatINR(extraKept)} extra kept per 100 orders
              </p>
            </div>

            {/* Quiet plain-English footnote */}
            <p className="mt-5 border-t border-[#1C140E]/12 pt-4 text-[12px] leading-[1.55] text-[#5E5348]">
              Illustrative 100-order model at ₹2,490 MRP. Fewer returned COD
              parcels let us pass ₹100 straight back to prepaid UPI orders while
              disclosing the flat ₹49 COD fee upfront. Demo pricing only with
              zero real charges.
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
