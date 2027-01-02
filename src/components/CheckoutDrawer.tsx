import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { assetUrl } from '../lib/assetUrl';
import {
  CheckoutDeliverySchema,
  formatINR,
  getVariant,
  lookupPincode,
  calculateOrderSummary,
  type CartItem,
  type PaymentMethod,
  type VariantId,
} from '../lib/pricing';
import type { ToastTone } from './ToastStack';

/**
 * Security note (backend contract):
 * A live deployment MUST recompute item totals, discounts, and COD fees on the server
 * and verify Razorpay webhook signatures using HMAC-SHA256 over the raw request body.
 */

interface CheckoutDrawerProps {
  open: boolean;
  items: CartItem[];
  initialPincode?: string;
  paymentMethod: PaymentMethod;
  onChangePaymentMethod: (method: PaymentMethod) => void;
  onAddItem: (variantId: VariantId) => void;
  onUpdateQty: (variantId: VariantId, nextQty: number) => void;
  onRemoveItem: (variantId: VariantId) => void;
  onClearCart: () => void;
  onClose: () => void;
  onNotify: (message: string, tone?: ToastTone) => void;
}

type CheckoutStep = 1 | 2 | 3;
type UpiApp = 'GPay' | 'PhonePe' | 'Paytm' | 'Other';
type ConfirmedKind = 'upi' | 'cod-gate' | 'cod-confirmed' | 'card' | 'verifying';

interface FieldErrors {
  fullName?: string;
  phone?: string;
  pincode?: string;
  address?: string;
  upiId?: string;
  consent?: string;
}

const STEP_LABELS: Record<CheckoutStep, string> = {
  1: 'Delivery',
  2: 'Payment',
  3: 'Confirmed',
};

const UPI_ID_REGEX = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;

function ClearableInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
  shakeKey,
  prefix,
  inputMode,
  maxLength,
  autoComplete,
  helperText,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  error?: string;
  shakeKey: number;
  prefix?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  maxLength?: number;
  autoComplete?: string;
  helperText?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[11.5px] font-medium text-[#5E5348]">
        {label}
      </label>
      <motion.div
        key={`${id}-${shakeKey}`}
        animate={error && shakeKey > 0 ? { x: [0, -6, 5, -3, 1, 0] } : { x: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="relative mt-0.5 flex items-center"
      >
        {prefix && (
          <span className="pointer-events-none absolute left-0 text-[14px] text-[#5E5348]">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode={inputMode}
          maxLength={maxLength}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`h-10 w-full border-0 border-b bg-transparent pr-9 text-[14.5px] text-[#1C140E] placeholder:text-[#1C140E]/35 focus:outline-none ${
            prefix ? 'pl-8 num-code' : 'pl-0'
          } ${
            error
              ? 'border-[#A84432] focus:border-[#A84432]'
              : 'border-[#1C140E]/22 focus:border-[#1C140E]'
          }`}
        />
        <AnimatePresence>
          {value.length > 0 && (
            <motion.button
              type="button"
              onClick={() => onChange('')}
              aria-label={`Clear ${label}`}
              initial={{ opacity: 0, filter: 'blur(2px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(3px)' }}
              transition={{ duration: 0.14 }}
              className="absolute right-0 inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5E5348] hover:bg-[#ECE6DA] hover:text-[#1C140E]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>
      {helperText && !error && (
        <p className="mt-1 text-[11.5px] text-[#6A5D50]">{helperText}</p>
      )}
      {error && (
        <p className="mt-1 flex items-center gap-1 text-[11.5px] font-medium text-[#A84432]">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

function SvgCheckmark() {
  return (
    <motion.svg
      viewBox="0 0 56 56"
      className="h-12 w-12 text-[#8C6F47]"
      initial={{ opacity: 0.4, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      aria-hidden="true"
    >
      <motion.circle
        cx="28"
        cy="28"
        r="25"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M17.5 29l6.8 6.8 14.2-15.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.svg>
  );
}

export function CheckoutDrawer({
  open,
  items,
  initialPincode = '',
  paymentMethod,
  onChangePaymentMethod,
  onAddItem,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onClose,
  onNotify,
}: CheckoutDrawerProps) {
  const [step, setStep] = useState<CheckoutStep>(1);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [pincode, setPincode] = useState(initialPincode);
  const [cityState, setCityState] = useState('');
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [consent, setConsent] = useState(false);
  const [upiApp, setUpiApp] = useState<UpiApp>('GPay');
  const [otherDropdownOpen, setOtherDropdownOpen] = useState(false);
  const [upiId, setUpiId] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [shakeKey, setShakeKey] = useState(0);
  const [confirmedKind, setConfirmedKind] = useState<ConfirmedKind>('upi');
  const [orderId, setOrderId] = useState('SMB-2604');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const verifyTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const summary = useMemo(
    () => calculateOrderSummary(items, paymentMethod),
    [items, paymentMethod],
  );

  // Body scroll lock & Escape handler
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleCloseDrawer();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (verifyTimerRef.current !== null) {
        window.clearTimeout(verifyTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Auto-reset completed Step 3 order when drawer closes so reopening starts fresh.
  const handleCloseDrawer = () => {
    if (
      step === 3 &&
      (confirmedKind === 'upi' ||
        confirmedKind === 'cod-confirmed' ||
        confirmedKind === 'card')
    ) {
      onClearCart();
      setStep(1);
      setConfirmedKind('upi');
      setConsent(false);
      setErrors({});
    }
    onClose();
  };

  // Sync Hero-verified pincode when drawer opens if Step 1 pincode is still empty.
  useEffect(() => {
    if (open && initialPincode && !pincode) {
      setPincode(initialPincode);
    }
  }, [open, initialPincode, pincode]);

  // Clear stale UPI ID error whenever user switches back from Other UPI ID.
  useEffect(() => {
    if (upiApp !== 'Other' && errors.upiId) {
      setErrors((e) => ({ ...e, upiId: undefined }));
    }
  }, [upiApp, errors.upiId]);

  // Auto-fill city/state when a valid 6-digit Indian pincode is typed
  useEffect(() => {
    if (pincode.length !== 6) {
      setCityState('');
      return;
    }
    const res = lookupPincode(pincode);
    if ('error' in res) {
      setCityState('');
    } else {
      setCityState(`${res.city}, ${res.state}`);
    }
  }, [pincode]);

  // Reset confirmation if user empties cart
  useEffect(() => {
    if (items.length === 0 && step !== 1) {
      setStep(1);
    }
  }, [items.length, step]);

  // Optimistic stepper with documented error-rollback helper (low-stakes qty only)
  const handleOptimisticQty = (variantId: VariantId, prevQty: number, nextQty: number) => {
    if (nextQty < 1 || nextQty > 10) return;
    try {
      onUpdateQty(variantId, nextQty);
    } catch {
      onUpdateQty(variantId, prevQty);
      onNotify('Could not update quantity. Reverted to previous count.', 'error');
    }
  };

  const validateStep1 = (): boolean => {
    const partial = CheckoutDeliverySchema.safeParse({
      fullName,
      phone,
      pincode,
      address,
      landmark,
      consentAccepted: true, // Checked in Step 2
    });

    if (partial.success) {
      setErrors({});
      return true;
    }

    const nextErrs: FieldErrors = {};
    for (const issue of partial.error.issues) {
      const key = issue.path[0] as keyof FieldErrors;
      if (key && key !== 'consent') {
        nextErrs[key] = issue.message;
      }
    }
    setErrors(nextErrs);
    setShakeKey((k) => k + 1);
    return false;
  };

  const handleContinueToPayment = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const runUpiVerification = () => {
    setOrderId('SMB-2604');
    setConfirmedKind('verifying');
    setStep(3);
    if (verifyTimerRef.current !== null) {
      window.clearTimeout(verifyTimerRef.current);
    }
    // Non-optimistic verification pause (~1.1s) before showing success draw
    verifyTimerRef.current = window.setTimeout(() => {
      setConfirmedKind('upi');
    }, 1100);
  };

  const handlePlaceOrder = () => {
    const nextErrs: FieldErrors = {};
    if (paymentMethod === 'upi' && upiApp === 'Other' && !UPI_ID_REGEX.test(upiId.trim())) {
      nextErrs.upiId = 'Enter a valid UPI ID, like name@bank.';
    }
    if (!consent) {
      nextErrs.consent = 'Confirm consent before proceeding with this concept order.';
    }

    if (Object.keys(nextErrs).length > 0) {
      setErrors(nextErrs);
      setShakeKey((k) => k + 1);
      return;
    }

    setErrors({});

    if (paymentMethod === 'upi') {
      runUpiVerification();
    } else if (paymentMethod === 'cod') {
      setConfirmedKind('cod-gate');
      setStep(3);
    } else {
      setOrderId('SMB-2604-CRD');
      setConfirmedKind('card');
      setStep(3);
    }
  };

  const handleSwitchCodToUpi = () => {
    onChangePaymentMethod('upi');
    onNotify('Switched to UPI — ₹100 saved', 'success');
    runUpiVerification();
  };

  const buildOrderSummaryText = () => {
    return [
      'SEMB — Order Summary (DEMO CONCEPT)',
      `Order ID: ${confirmedKind === 'cod-gate' ? 'Pending WhatsApp Confirmation' : orderId}`,
      `Payment Method: ${paymentMethod.toUpperCase()}`,
      `Name: ${fullName || 'Demo Buyer'}`,
      `Phone: +91 ${phone}`,
      `Address: ${address}${landmark ? `, Landmark: ${landmark}` : ''}, ${pincode}${cityState ? ` (${cityState})` : ''}`,
      'Items: ' + items.map((it) => `${getVariant(it.variantId).label} x ${it.qty}`).join(', '),
      `Total Payable: ${formatINR(summary.totalPayable)}`,
      'Note: Concept demo only. No payment collected.',
    ].join('\n');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildOrderSummaryText());
      setCopiedSummary(true);
      onNotify('Order summary copied', 'success');
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopiedSummary(false), 1800);
    } catch {
      onNotify('Could not copy summary. Please copy it manually.', 'error');
    }
  };

  const handleDownloadReceipt = () => {
    const lines = [
      'SEMB — DEMO CONCEPT RECEIPT (NO PAYMENT PROCESSED)',
      `Order ID: ${orderId}`,
      `Payment Method: ${paymentMethod.toUpperCase()}`,
      `Name: ${fullName || 'Demo Buyer'}`,
      `Phone: +91 ${phone}`,
      `Address: ${address}${landmark ? `, Landmark: ${landmark}` : ''}`,
      `Pincode: ${pincode}${cityState ? ` (${cityState})` : ''}`,
      '---',
      ...items.map((item) => {
        const v = getVariant(item.variantId);
        return `${v.label} x ${item.qty} = ${formatINR(v.mrp * item.qty)}`;
      }),
      `Discount: -${formatINR(summary.discount)}`,
      `Handling Fee: ${formatINR(summary.handlingFee)}`,
      `Shipping: Free`,
      `Total Payable: ${formatINR(summary.totalPayable)}`,
      '---',
      'Fictional concept demo by S A Sanush. Zero charges collected.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${orderId.toLowerCase()}-demo-receipt.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify('Demo receipt downloaded', 'info');
  };

  const progressPct =
    step === 1
      ? 33
      : step === 2
        ? 66
        : confirmedKind === 'cod-gate'
          ? 85
          : confirmedKind === 'verifying'
            ? 90
            : 100;

  const stepLabel =
    step === 3 && confirmedKind === 'cod-gate'
      ? 'Verify COD'
      : step === 3 && confirmedKind === 'verifying'
        ? 'Verifying UPI'
        : STEP_LABELS[step];

  const upiOrderSummary = useMemo(
    () => calculateOrderSummary(items, 'upi'),
    [items],
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            onClick={handleCloseDrawer}
            className="absolute inset-0 bg-[#1C140E]/45 backdrop-blur-[2px] will-change-[opacity]"
          />

          {/* Slide-over panel (440px desktop / full-width mobile, pinned header + footer) */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-[100svh] w-full max-w-[440px] flex-col border-l border-[#1C140E]/16 bg-[#F5F1E8] text-[#1C140E] will-change-transform"
          >
            {items.length === 0 ? (
              /* Concept 8: Split Morning Mood — Full-Bleed Tap Halves */
              <div
                className="relative flex h-full w-full flex-col"
                style={{
                  fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
                }}
              >
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  aria-label="Close cart drawer"
                  className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1C140E]/16 bg-[#F5F1E8]/90 text-[#1C140E] backdrop-blur-xs transition-colors hover:bg-[#ECE6DA]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>

                {/* Top Half: Solo & slow (200 ml — Warm Ivory) */}
                <button
                  type="button"
                  onClick={() => onAddItem('200ml')}
                  className="group relative flex flex-1 flex-col justify-between overflow-hidden bg-[#F5F1E8] p-7 text-left text-[#1C140E] transition-colors hover:bg-[#EFE9DC] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#8C6F47]"
                >
                  <div className="relative z-10 pr-12">
                    <h2 className="text-[34px] leading-[1.04] font-medium tracking-[-0.025em] sm:text-[38px]">
                      Solo &amp;
                      <br />
                      slow.
                    </h2>
                    <p className="mt-2 text-[13.5px] text-[#5E5348]">
                      1–3 cups each morning
                    </p>
                  </div>

                  <div className="pointer-events-none relative my-auto flex w-full items-center justify-end pr-2">
                    <img
                      src={assetUrl('assets/cart-solo-200.webp')}
                      alt="Single steaming spun-brass South Indian davara tumbler for solo mornings"
                      width={640}
                      height={640}
                      className="h-[190px] w-[190px] object-contain transition-transform duration-700 ease-out group-hover:scale-[1.05] sm:h-[215px] sm:w-[215px]"
                    />
                  </div>

                  <div className="relative z-10 flex items-baseline justify-between border-t border-[#1C140E]/14 pt-3.5">
                    <span className="num-price text-[16px] font-semibold">
                      200 ml, {formatINR(2390)}
                    </span>
                    <span className="text-[12.5px] font-medium text-[#7A5B2B]">
                      Tap to add
                    </span>
                  </div>
                </button>

                {/* Bottom Half: Family & guests (350 ml — Deep Espresso) */}
                <button
                  type="button"
                  onClick={() => onAddItem('350ml')}
                  className="group relative flex flex-1 flex-col justify-between overflow-hidden bg-[#1C140E] p-7 text-left text-[#F5EFE4] transition-colors hover:bg-[#231911] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C8B598]"
                >
                  <div className="relative z-10">
                    <h2 className="text-[34px] leading-[1.04] font-medium tracking-[-0.025em] sm:text-[38px]">
                      Family &amp;
                      <br />
                      guests.
                    </h2>
                    <p className="mt-2 text-[13.5px] text-[#D8CEC0]/80">
                      4–5 cups each morning
                    </p>
                  </div>

                  <div className="pointer-events-none relative my-auto flex w-full items-center justify-end pr-2">
                    <img
                      src={assetUrl('assets/cart-family-350.webp')}
                      alt="Three steaming spun-brass South Indian davara tumblers arranged for family and guests"
                      width={640}
                      height={640}
                      className="h-[195px] w-[195px] object-contain transition-transform duration-700 ease-out group-hover:scale-[1.05] sm:h-[225px] sm:w-[225px]"
                    />
                  </div>

                  <div className="relative z-10 flex items-baseline justify-between border-t border-[#F5EFE4]/16 pt-3.5">
                    <span className="num-price text-[16px] font-semibold">
                      350 ml, {formatINR(3090)}
                    </span>
                    <span className="text-[12.5px] font-medium text-[#C8B598]">
                      Tap to add
                    </span>
                  </div>
                </button>
              </div>
            ) : (
              <>
            {/* Header + subtle brass progress line */}
            <div
              className="shrink-0 px-6 pt-5 pb-3"
              style={{
                fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="checkout-drawer-title" className="text-[20px] leading-tight font-semibold tracking-[-0.02em] text-[#1C140E]">
                    {step === 1 ? 'Delivery' : step === 2 ? 'Payment' : 'Order placed'}
                  </h2>
                  <p className="mt-0.5 text-[12px] font-medium text-[#7A5B2B]">
                    Step {step} of 3 — {stepLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCloseDrawer}
                  aria-label="Close checkout drawer"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1C140E]/16 text-[#4F4236] transition-colors hover:bg-[#ECE6DA] hover:text-[#1C140E]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3.5 h-[2px] w-full overflow-hidden rounded-full bg-[#1C140E]/10">
                <motion.div
                  className="h-full bg-[#8C6F47]"
                  initial={false}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>

            {/* Body */}
            <div
              className="min-h-0 flex-1 overflow-y-auto px-6 py-2"
              style={{
                fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
              }}
            >
              {true && (
                <>
                  {/* Line items shown in Steps 1 & 2 */}
                  {step !== 3 && (
                    <div className="mb-5">
                      <AnimatePresence initial={false}>
                        {items.map((item) => {
                          const v = getVariant(item.variantId);
                          const thumb =
                            item.variantId === '200ml'
                              ? 'assets/cart-solo-200.webp'
                              : 'assets/cart-family-350.webp';
                          return (
                            <motion.div
                              key={item.variantId}
                              layout
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                              transition={{ duration: 0.2 }}
                              drag="x"
                              dragConstraints={{ left: -96, right: 0 }}
                              dragElastic={0.1}
                              onDragEnd={(_, info) => {
                                if (info.offset.x < -76) {
                                  onRemoveItem(item.variantId);
                                }
                              }}
                              className="flex items-center justify-between gap-3 border-b border-[#1C140E]/12 py-3.5"
                            >
                              <div className="flex min-w-0 flex-1 items-center gap-3">
                                <img
                                  src={assetUrl(thumb)}
                                  alt={`Semb ${v.label} spun-brass brewer`}
                                  width={640}
                                  height={640}
                                  className="h-12 w-12 shrink-0 rounded-[6px] object-cover"
                                />
                                <div className="min-w-0">
                                  <p className="truncate text-[14px] font-semibold text-[#1C140E]">
                                    Semb {v.label}
                                  </p>
                                  <p className="num-price text-[12px] text-[#5E5348]">
                                    {formatINR(v.mrp)} MRP
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <div className="inline-flex items-center gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOptimisticQty(item.variantId, item.qty, item.qty - 1)
                                    }
                                    disabled={item.qty <= 1}
                                    aria-label={`Decrease quantity for ${v.label}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#1C140E] hover:bg-[#ECE6DA] disabled:opacity-35"
                                  >
                                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <span className="num-price min-w-[20px] text-center text-[13.5px] font-semibold text-[#1C140E]">
                                    {item.qty}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOptimisticQty(item.variantId, item.qty, item.qty + 1)
                                    }
                                    disabled={item.qty >= 10}
                                    aria-label={`Increase quantity for ${v.label}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#1C140E] hover:bg-[#ECE6DA] disabled:opacity-35"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => onRemoveItem(item.variantId)}
                                  aria-label={`Remove ${v.label} from cart`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#6A5D50] hover:bg-[#A84432]/10 hover:text-[#A84432]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Step 1: Delivery (Shipping Label Ledger — bottom underlines, paired Mobile + Pincode) */}
                  {step === 1 && (
                    <motion.div
                      key="checkout-step-1"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
                      className="space-y-5 pb-4"
                    >
                      <ClearableInput
                        id="ck-name"
                        label="Full name"
                        value={fullName}
                        onChange={(val) => {
                          setFullName(val);
                          if (errors.fullName) setErrors((e) => ({ ...e, fullName: undefined }));
                        }}
                        placeholder="Ananya Nair"
                        autoComplete="name"
                        error={errors.fullName}
                        shakeKey={shakeKey}
                      />

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1.35fr_1fr] sm:gap-4">
                        <ClearableInput
                          id="ck-phone"
                          label="Mobile"
                          prefix="+91"
                          inputMode="numeric"
                          maxLength={10}
                          autoComplete="tel-national"
                          value={phone}
                          onChange={(val) => {
                            const digits = val.replace(/\D/g, '').slice(0, 10);
                            setPhone(digits);
                            if (errors.phone) setErrors((e) => ({ ...e, phone: undefined }));
                          }}
                          placeholder="9876543210"
                          error={errors.phone}
                          shakeKey={shakeKey}
                        />

                        <ClearableInput
                          id="ck-pincode"
                          label="Pincode"
                          inputMode="numeric"
                          maxLength={6}
                          autoComplete="postal-code"
                          value={pincode}
                          onChange={(val) => {
                            const digits = val.replace(/\D/g, '').slice(0, 6);
                            setPincode(digits);
                            if (errors.pincode) setErrors((e) => ({ ...e, pincode: undefined }));
                          }}
                          placeholder="560001"
                          helperText={cityState ? `${cityState}` : undefined}
                          error={errors.pincode}
                          shakeKey={shakeKey}
                        />
                      </div>

                      <ClearableInput
                        id="ck-address"
                        label="Flat, building & street"
                        autoComplete="street-address"
                        value={address}
                        onChange={(val) => {
                          setAddress(val);
                          if (errors.address) setErrors((e) => ({ ...e, address: undefined }));
                        }}
                        placeholder="House no., apartment, street name"
                        error={errors.address}
                        shakeKey={shakeKey}
                      />

                      <ClearableInput
                        id="ck-landmark"
                        label="Landmark (optional)"
                        value={landmark}
                        onChange={setLandmark}
                        placeholder="Near temple or metro gate"
                        shakeKey={shakeKey}
                      />
                    </motion.div>
                  )}

                  {/* Step 2: Payment (Shipping Label Ledger — open bottom-hairline radio rows) */}
                  {step === 2 && (
                    <motion.div
                      key="checkout-step-2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
                      className="pb-4"
                    >
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="mb-3 text-[12px] font-medium text-[#5E5348] underline decoration-[#1C140E]/25 underline-offset-4 transition-colors hover:text-[#1C140E]"
                      >
                        Edit delivery address
                      </button>

                      {/* Option A: UPI */}
                      <div className="border-b border-[#1C140E]/14 py-4">
                        <button
                          type="button"
                          onClick={() => onChangePaymentMethod('upi')}
                          className="flex w-full items-start justify-between gap-3 text-left"
                        >
                          <span className="flex items-start gap-2.5">
                            <span
                              className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                                paymentMethod === 'upi' ? 'border-[#8C6F47]' : 'border-[#1C140E]/35'
                              }`}
                            >
                              {paymentMethod === 'upi' && (
                                <span className="h-2 w-2 rounded-full bg-[#8C6F47]" />
                              )}
                            </span>
                            <span>
                              <span className="block text-[14.5px] font-semibold text-[#1C140E]">
                                UPI
                              </span>
                              <span className="mt-0.5 block text-[12px] font-medium text-[#7A5B2B]">
                                Save {formatINR(summary.itemCount * 100)} instantly, free shipping
                              </span>
                            </span>
                          </span>
                          <span className="num-price text-[14.5px] font-semibold text-[#1C140E]">
                            {formatINR(calculateOrderSummary(items, 'upi').totalPayable)}
                          </span>
                        </button>

                        {paymentMethod === 'upi' && (
                          <div className="mt-3.5 pl-[26px]">
                            <div className="flex flex-wrap gap-2">
                              {(['GPay', 'PhonePe', 'Paytm'] as const).map((app) => (
                                <button
                                  key={app}
                                  type="button"
                                  onClick={() => {
                                    setUpiApp(app);
                                    setOtherDropdownOpen(false);
                                    setErrors((e) => ({ ...e, upiId: undefined }));
                                  }}
                                  className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                                    upiApp === app
                                      ? 'border-[#1C140E] bg-[#1C140E] text-[#F5EFE4]'
                                      : 'border-[#1C140E]/18 bg-transparent text-[#4F4236] hover:border-[#1C140E]/45 hover:text-[#1C140E]'
                                  }`}
                                >
                                  {app}
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() => {
                                  setUpiApp('Other');
                                  setOtherDropdownOpen((v) => !v);
                                }}
                                className={`rounded-full border px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                                  upiApp === 'Other'
                                    ? 'border-[#1C140E] bg-[#1C140E] text-[#F5EFE4]'
                                    : 'border-[#1C140E]/18 bg-transparent text-[#4F4236] hover:border-[#1C140E]/45 hover:text-[#1C140E]'
                                }`}
                              >
                                UPI ID
                              </button>
                            </div>

                            <AnimatePresence>
                              {(otherDropdownOpen || upiApp === 'Other') && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  transition={{ duration: 0.18 }}
                                  className="overflow-hidden"
                                >
                                  <div className="pt-3.5">
                                    <ClearableInput
                                      id="ck-upi-id"
                                      label="UPI handle"
                                      value={upiId}
                                      onChange={(val) => {
                                        setUpiId(val);
                                        if (errors.upiId)
                                          setErrors((e) => ({ ...e, upiId: undefined }));
                                      }}
                                      placeholder="name@bank"
                                      error={errors.upiId}
                                      shakeKey={shakeKey}
                                    />
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}
                      </div>

                      {/* Option B: Cash on Delivery */}
                      <div className="border-b border-[#1C140E]/14 py-4">
                        <button
                          type="button"
                          onClick={() => onChangePaymentMethod('cod')}
                          className="flex w-full items-start justify-between gap-3 text-left"
                        >
                          <span className="flex items-start gap-2.5">
                            <span
                              className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                                paymentMethod === 'cod' ? 'border-[#8C6F47]' : 'border-[#1C140E]/35'
                              }`}
                            >
                              {paymentMethod === 'cod' && (
                                <span className="h-2 w-2 rounded-full bg-[#8C6F47]" />
                              )}
                            </span>
                            <span>
                              <span className="block text-[14.5px] font-semibold text-[#1C140E]">
                                Cash on Delivery
                              </span>
                              <span className="mt-0.5 block text-[12px] text-[#5E5348]">
                                ₹49 handling fee upfront, confirmed on WhatsApp
                              </span>
                            </span>
                          </span>
                          <span className="num-price text-[14.5px] font-semibold text-[#1C140E]">
                            {formatINR(calculateOrderSummary(items, 'cod').totalPayable)}
                          </span>
                        </button>
                      </div>

                      {/* Option C: Cards & Netbanking */}
                      <div className="border-b border-[#1C140E]/14 py-4">
                        <button
                          type="button"
                          onClick={() => onChangePaymentMethod('card')}
                          className="flex w-full items-start justify-between gap-3 text-left"
                        >
                          <span className="flex items-start gap-2.5">
                            <span
                              className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                                paymentMethod === 'card' ? 'border-[#8C6F47]' : 'border-[#1C140E]/35'
                              }`}
                            >
                              {paymentMethod === 'card' && (
                                <span className="h-2 w-2 rounded-full bg-[#8C6F47]" />
                              )}
                            </span>
                            <span>
                              <span className="block text-[14.5px] font-semibold text-[#1C140E]">
                                Cards &amp; Netbanking
                              </span>
                              <span className="mt-0.5 block text-[12px] text-[#5E5348]">
                                Demo flow with zero hidden fees
                              </span>
                            </span>
                          </span>
                          <span className="num-price text-[14.5px] font-semibold text-[#1C140E]">
                            {formatINR(calculateOrderSummary(items, 'card').totalPayable)}
                          </span>
                        </button>
                      </div>

                      {/* Un-prechecked consent checkbox */}
                      <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-[12px] leading-relaxed text-[#4F4236]">
                        <span
                          className={`relative mt-0.5 inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] border transition-colors ${
                            consent
                              ? 'border-[#1C140E] bg-[#1C140E] text-[#F5EFE4]'
                              : 'border-[#1C140E]/35 bg-transparent'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={consent}
                            onChange={(e) => {
                              setConsent(e.target.checked);
                              if (errors.consent) setErrors((er) => ({ ...er, consent: undefined }));
                            }}
                            className="sr-only"
                          />
                          {consent && (
                            <motion.svg
                              viewBox="0 0 16 16"
                              className="h-3 w-3"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                            >
                              <motion.path
                                d="M3 8.5l3 3 7-7"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.2 }}
                              />
                            </motion.svg>
                          )}
                        </span>
                        <span>
                          Send order status updates on WhatsApp and SMS (demo).
                        </span>
                      </label>
                      {errors.consent && (
                        <p className="mt-1.5 flex items-center gap-1 text-[11.5px] font-medium text-[#A84432]">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.consent}</span>
                        </p>
                      )}
                    </motion.div>
                  )}

                  {/* Step 3: Confirmation / COD WhatsApp Gate (Shipping Label Ledger) */}
                  {step === 3 && (
                    <motion.div
                      key="checkout-step-3"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="flex h-full flex-col justify-between py-2"
                    >
                      {confirmedKind === 'verifying' && (
                        <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                          <div className="h-10 w-10 animate-pulse rounded-full border-2 border-[#8C6F47]/40" />
                          <p className="mt-4 text-[15px] font-medium text-[#1C140E]">
                            Confirming UPI demo order...
                          </p>
                          <p className="mt-1 text-[12px] text-[#5E5348]">
                            No funds are charged in this demo.
                          </p>
                        </div>
                      )}

                      {confirmedKind === 'cod-gate' && (
                        <div className="flex flex-1 flex-col justify-between gap-6">
                          <div>
                            <h3 className="text-[18px] font-semibold text-[#1C140E]">
                              Confirm Cash on Delivery
                            </h3>
                            <p className="mt-1 text-[13px] leading-relaxed text-[#5E5348]">
                              Simulated WhatsApp check before dispatch.
                            </p>

                            <dl className="mt-5 divide-y divide-[#1C140E]/12 border-t border-b border-[#1C140E]/12 text-[13px]">
                              <div className="flex justify-between gap-3 py-2.5">
                                <dt className="text-[#5E5348]">Buyer</dt>
                                <dd className="text-right font-medium text-[#1C140E]">{fullName}</dd>
                              </div>
                              <div className="flex justify-between gap-3 py-2.5">
                                <dt className="text-[#5E5348]">Items</dt>
                                <dd className="text-right font-medium text-[#1C140E]">
                                  {items
                                    .map((it) => `${getVariant(it.variantId).label} x ${it.qty}`)
                                    .join(', ')}
                                </dd>
                              </div>
                              <div className="flex justify-between gap-3 py-2.5">
                                <dt className="text-[#5E5348]">Address</dt>
                                <dd className="max-w-[210px] break-words text-right text-[#1C140E]">
                                  {address}
                                  {landmark ? `, ${landmark}` : ''}, {pincode}
                                </dd>
                              </div>
                              <div className="flex justify-between gap-3 py-2.5">
                                <dt className="text-[#5E5348]">COD total</dt>
                                <dd className="num-price font-semibold text-[#1C140E]">
                                  {formatINR(calculateOrderSummary(items, 'cod').totalPayable)}
                                </dd>
                              </div>
                            </dl>
                          </div>

                          <div className="space-y-2.5 pb-2">
                            <button
                              type="button"
                              onClick={handleSwitchCodToUpi}
                              className="h-12 w-full rounded-full bg-[#1C140E] px-5 text-[14px] font-medium text-[#F5EFE4] transition-colors hover:bg-[#2F231A]"
                            >
                              Switch to UPI — {formatINR(upiOrderSummary.totalPayable)}
                            </button>
                            <p className="text-center text-[11.5px] text-[#7A5B2B]">
                              Saves {formatINR(upiOrderSummary.discount)} and waives the ₹49 COD fee.
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                setOrderId('SMB-2604-COD');
                                setConfirmedKind('cod-confirmed');
                              }}
                              className="h-11 w-full rounded-full border border-[#1C140E]/22 bg-transparent text-[13.5px] font-medium text-[#1C140E] transition-colors hover:bg-[#ECE6DA]"
                            >
                              Confirm COD order
                            </button>
                            <div className="flex items-center justify-center gap-5 pt-1 text-[12px] text-[#5E5348]">
                              <button
                                type="button"
                                onClick={handleCopySummary}
                                className="underline decoration-[#1C140E]/25 underline-offset-4 hover:text-[#1C140E]"
                              >
                                {copiedSummary ? 'Copied summary' : 'Copy summary'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="underline decoration-[#1C140E]/25 underline-offset-4 hover:text-[#1C140E]"
                              >
                                Edit address
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {(confirmedKind === 'upi' ||
                        confirmedKind === 'cod-confirmed' ||
                        confirmedKind === 'card') && (
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="pt-8 text-center">
                            <div className="flex justify-center">
                              <SvgCheckmark />
                            </div>
                            <h3 className="mt-5 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-[#1C140E]">
                              Confirmed
                            </h3>
                            <p className="num-code mt-1 text-[13px] font-semibold text-[#7A5B2B]">
                              {orderId}
                            </p>
                            <p className="mx-auto mt-3 max-w-[270px] text-[13px] leading-relaxed text-[#5E5348]">
                              Dispatches within 24 hours. No charge was collected
                              in this demo.
                            </p>

                            <dl className="mt-8 divide-y divide-[#1C140E]/12 border-t border-b border-[#1C140E]/12 text-left text-[13.5px]">
                              <div className="flex justify-between py-3">
                                <dt className="text-[#5E5348]">Method</dt>
                                <dd className="font-semibold text-[#1C140E]">
                                  {confirmedKind === 'upi'
                                    ? `UPI (${upiApp})`
                                    : confirmedKind === 'cod-confirmed'
                                      ? 'Cash on Delivery'
                                      : 'Cards & Netbanking'}
                                </dd>
                              </div>
                              <div className="flex justify-between py-3">
                                <dt className="text-[#5E5348]">Total</dt>
                                <dd className="num-price font-semibold text-[#1C140E]">
                                  {formatINR(summary.totalPayable)}
                                </dd>
                              </div>
                            </dl>
                          </div>

                          <div className="pt-6 pb-2">
                            <div className="mb-4 flex items-center justify-center gap-6 text-[12.5px] text-[#4F4236]">
                              <button
                                type="button"
                                onClick={handleCopySummary}
                                className="inline-flex items-center gap-1 underline decoration-[#1C140E]/25 underline-offset-4 hover:text-[#1C140E]"
                              >
                                {copiedSummary && <Check className="h-3.5 w-3.5 text-[#7A5B2B]" aria-hidden="true" />}
                                <span>{copiedSummary ? 'Copied' : 'Copy summary'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleDownloadReceipt}
                                className="underline decoration-[#1C140E]/25 underline-offset-4 hover:text-[#1C140E]"
                              >
                                Download receipt
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={handleCloseDrawer}
                              className="h-12 w-full rounded-full bg-[#1C140E] px-6 text-[14px] font-medium text-[#F5EFE4] transition-colors hover:bg-[#2F231A]"
                            >
                              Back to store
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </>
              )}
            </div>

            {/* Sticky Footer Summary + Primary Action (Steps 1 & 2) */}
            {items.length > 0 && step !== 3 && (
              <div
                className="shrink-0 border-t border-[#1C140E]/12 bg-[#F5F1E8] px-6 py-4"
                style={{
                  fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
                }}
              >
                <div className="mb-3.5 flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-[13.5px] font-semibold text-[#1C140E]">
                      Total payable
                    </p>
                    <p className="text-[11.5px] text-[#5E5348]">
                      {summary.discount > 0
                        ? `${formatINR(summary.discount)} off UPI, free shipping`
                        : summary.handlingFee > 0
                          ? `Includes ${formatINR(summary.handlingFee)} COD fee`
                          : 'Free shipping, GST included'}
                    </p>
                  </div>
                  <p className="num-price text-[22px] font-semibold tracking-[-0.02em] text-[#1C140E]">
                    {formatINR(summary.totalPayable)}
                  </p>
                </div>

                {step === 1 ? (
                  <button
                    type="button"
                    onClick={handleContinueToPayment}
                    className="h-12 w-full rounded-full bg-[#1C140E] px-6 text-[14px] font-medium text-[#F5EFE4] transition-colors hover:bg-[#2F231A]"
                  >
                    Continue to payment
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePlaceOrder}
                    className="h-12 w-full rounded-full bg-[#1C140E] px-6 text-[14px] font-medium text-[#F5EFE4] transition-colors hover:bg-[#2F231A]"
                  >
                    {paymentMethod === 'upi'
                      ? `Pay ${formatINR(summary.totalPayable)} with UPI`
                      : paymentMethod === 'cod'
                        ? `Review COD (${formatINR(summary.totalPayable)})`
                        : `Place demo order (${formatINR(summary.totalPayable)})`}
                  </button>
                )}
              </div>
            )}
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
