import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import sembData from '../data/sembData.json';
import { calculateContribution, formatINR } from '../lib/pricing';

interface UxNotesModalProps {
  open: boolean;
  onClose: () => void;
}

interface PresetConfig {
  id: string;
  label: string;
  prepaidSharePct: number;
  codRtoRatePct: number;
  upiDiscount: 0 | 100 | 150;
  codFeeCharged: number;
  waVerifyCost: number;
}

const PRESETS: PresetConfig[] = [
  {
    id: 'baseline',
    label: 'Baseline (No Nudge)',
    prepaidSharePct: 55,
    codRtoRatePct: 28,
    upiDiscount: 0,
    codFeeCharged: 0,
    waVerifyCost: 0,
  },
  {
    id: 'sweet-spot',
    label: '₹100 Sweet Spot',
    prepaidSharePct: 70,
    codRtoRatePct: 16,
    upiDiscount: 100,
    codFeeCharged: 49,
    waVerifyCost: 2,
  },
  {
    id: 'over-discount',
    label: '₹150 Over-Discount',
    prepaidSharePct: 72,
    codRtoRatePct: 14,
    upiDiscount: 150,
    codFeeCharged: 49,
    waVerifyCost: 2,
  },
];

const DISCOUNT_OPTIONS: (0 | 100 | 150)[] = [0, 100, 150];

export function UxNotesModal({ open, onClose }: UxNotesModalProps) {
  const [prepaidSharePct, setPrepaidSharePct] = useState(70);
  const [codRtoRatePct, setCodRtoRatePct] = useState(16);
  const [upiDiscount, setUpiDiscount] = useState<0 | 100 | 150>(100);
  const [codFeeCharged, setCodFeeCharged] = useState(49);
  const [waVerifyCost, setWaVerifyCost] = useState(2);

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

  const baselineContribution = useMemo(
    () =>
      calculateContribution({
        ...sembData.simulatorDefaults,
        prepaidShare: 0.55,
        codRtoRate: 0.28,
        upiDiscount: 0,
        codFeeCharged: 0,
        waVerifyCost: 0,
      }).totalContribution,
    [],
  );

  const sweetSpotContribution = useMemo(
    () =>
      calculateContribution({
        ...sembData.simulatorDefaults,
        prepaidShare: 0.7,
        codRtoRate: 0.16,
        upiDiscount: 100,
        codFeeCharged: 49,
        waVerifyCost: 2,
      }).totalContribution,
    [],
  );

  const result = useMemo(
    () =>
      calculateContribution({
        ...sembData.simulatorDefaults,
        prepaidShare: prepaidSharePct / 100,
        codRtoRate: codRtoRatePct / 100,
        upiDiscount,
        codFeeCharged,
        waVerifyCost,
      }),
    [prepaidSharePct, codRtoRatePct, upiDiscount, codFeeCharged, waVerifyCost],
  );

  const deltaVsBaseline = result.totalContribution - baselineContribution;
  const deltaVsSweetSpot = result.totalContribution - sweetSpotContribution;

  const applyPreset = (preset: PresetConfig) => {
    setPrepaidSharePct(preset.prepaidSharePct);
    setCodRtoRatePct(preset.codRtoRatePct);
    setUpiDiscount(preset.upiDiscount);
    setCodFeeCharged(preset.codFeeCharged);
    setWaVerifyCost(preset.waVerifyCost);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ux-notes-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink-primary/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-h-[90svh] w-full max-w-[680px] overflow-y-auto rounded-[8px] border border-border-strong bg-canvas p-5 md:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2
                  id="ux-notes-title"
                  className="text-xl font-semibold tracking-tight text-ink-primary md:text-2xl"
                >
                  Anti-RTO Margin Simulator
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  Compare prepaid share, COD return-to-origin rate, and UPI discount tradeoffs.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close UX Notes modal"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-border text-ink-secondary hover:bg-surface-hover hover:text-ink-primary"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* 3 one-click presets */}
            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              {PRESETS.map((preset) => {
                const isSelected =
                  prepaidSharePct === preset.prepaidSharePct &&
                  codRtoRatePct === preset.codRtoRatePct &&
                  upiDiscount === preset.upiDiscount &&
                  codFeeCharged === preset.codFeeCharged &&
                  waVerifyCost === preset.waVerifyCost;

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className={`min-h-[44px] rounded-[4px] border px-3 py-2 text-left text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-action-upi bg-action-tint text-action-upi'
                        : 'border-border-strong bg-surface text-ink-primary hover:bg-surface-hover'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Live output readout */}
            <div className="mt-5 grid gap-4 rounded-[8px] border border-border bg-surface p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-ink-muted">
                  Net contribution (per 100 orders)
                </p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={result.totalContribution}
                    initial={{ opacity: 0.4, filter: 'blur(3px)' }}
                    animate={{ opacity: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0.4, filter: 'blur(3px)' }}
                    transition={{ duration: 0.16 }}
                    className="num-price mt-1 text-3xl font-semibold tracking-tight text-ink-primary"
                  >
                    {formatINR(result.totalContribution)}
                  </motion.p>
                </AnimatePresence>
              </div>
              <div className="flex flex-col justify-center gap-1 text-sm">
                <p className="num-price text-ink-secondary">
                  Vs Baseline ({formatINR(baselineContribution)}):{' '}
                  <span
                    className={
                      deltaVsBaseline >= 0
                        ? 'font-medium text-action-upi'
                        : 'font-medium text-semantic-err'
                    }
                  >
                    {deltaVsBaseline >= 0 ? '+' : ''}
                    {formatINR(deltaVsBaseline)}
                  </span>
                </p>
                <p className="num-price text-ink-secondary">
                  Vs ₹100 Sweet Spot:{' '}
                  <span className="font-medium text-ink-primary">
                    {deltaVsSweetSpot >= 0 ? '+' : ''}
                    {formatINR(deltaVsSweetSpot)}
                  </span>
                </p>
                <p className="num-price text-xs text-ink-muted">
                  {result.prepaidOrders} prepaid, {result.codOrders} COD ({result.rtoCod} RTO)
                </p>
              </div>
            </div>

            {/* Interactive controls */}
            <div className="mt-5 space-y-4">
              <div>
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="sim-prepaid" className="font-medium text-ink-primary">
                    Prepaid share
                  </label>
                  <span className="num-price font-medium text-ink-primary">
                    {prepaidSharePct}%
                  </span>
                </div>
                <input
                  id="sim-prepaid"
                  type="range"
                  min={30}
                  max={95}
                  value={prepaidSharePct}
                  onChange={(e) => setPrepaidSharePct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[var(--action-upi)]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-sm">
                  <label htmlFor="sim-rto" className="font-medium text-ink-primary">
                    COD RTO rate
                  </label>
                  <span className="num-price font-medium text-ink-primary">{codRtoRatePct}%</span>
                </div>
                <input
                  id="sim-rto"
                  type="range"
                  min={5}
                  max={45}
                  value={codRtoRatePct}
                  onChange={(e) => setCodRtoRatePct(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[var(--action-upi)]"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-ink-primary">UPI discount</span>
                <div
                  role="radiogroup"
                  aria-label="Select UPI discount tier"
                  className="mt-2 grid grid-cols-3 gap-1 rounded-[4px] border border-border-strong bg-surface p-1"
                >
                  {DISCOUNT_OPTIONS.map((amount) => {
                    const active = upiDiscount === amount;
                    return (
                      <button
                        key={amount}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => {
                          setUpiDiscount(amount);
                          if (amount === 0) {
                            setCodFeeCharged(0);
                            setWaVerifyCost(0);
                          } else {
                            setCodFeeCharged(49);
                            setWaVerifyCost(2);
                          }
                        }}
                        className={`h-9 rounded-[4px] text-sm font-medium num-price ${
                          active
                            ? 'bg-canvas text-ink-primary'
                            : 'text-ink-secondary hover:text-ink-primary'
                        }`}
                      >
                        ₹{amount}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-ink-muted">
              Assumptions: 100 expected orders at ₹2,490 MRP, ~2% pre-dispatch prepaid cancels
              (no reverse shipping), illustrative unit costs (₹920 COGS, ₹95 forward, ₹85 reverse,
              ₹45 COD remittance, 0.5% blended prepaid PG fee).
            </p>

            {/* 4 concise engineering notes */}
            <div className="mt-6 border-t border-border pt-4">
              <h3 className="text-sm font-semibold text-ink-primary">Engineering notes</h3>
              <ul className="mt-2 grid gap-1.5 text-sm text-ink-secondary sm:grid-cols-2">
                <li>Hero Frame-0 loads eagerly with explicit dimensions.</li>
                <li>WCAG 2.1 AA contrast verified across light and dark tokens.</li>
                <li>All totals, ₹100 UPI savings, and ₹49 COD fee shown upfront.</li>
                <li>Demo payment states clearly labeled with zero backend charges.</li>
              </ul>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
