import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { Header } from './components/Header';
import { Preloader } from './components/Preloader';
import { CookieBanner } from './components/CookieBanner';
import { ToastStack, type ToastItem, type ToastTone } from './components/ToastStack';
import { ThemeProvider } from './lib/theme';
import { HomePage } from './pages/HomePage';
import { injectJsonLd } from './lib/schema';
import type { CartItem, PaymentMethod, VariantId } from './lib/pricing';

import { CheckoutDrawer } from './components/CheckoutDrawer';
import { UxNotesModal } from './components/UxNotesModal';

const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const PricingPage = lazy(() =>
  import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })),
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage })),
);
const RefundPage = lazy(() =>
  import('./pages/RefundPage').then((m) => ({ default: m.RefundPage })),
);

function RouteFallback() {
  return (
    <div className="mx-auto w-full max-w-[760px] px-5 py-16 text-sm text-ink-muted">
      Loading page...
    </div>
  );
}

function formatVariantLabel(id: VariantId): string {
  return id === '200ml' ? '200 ml' : '350 ml';
}

function AppShell() {
  const location = useLocation();
  const [selectedVariant, setSelectedVariant] = useState<VariantId>('200ml');
  const [verifiedPincode, setVerifiedPincode] = useState('');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [uxNotesOpen, setUxNotesOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastCounter = useRef(0);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Butter-smooth inertial scrolling (respects prefers-reduced-motion)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 2.4,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.45,
      touchMultiplier: 0.8,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis while drawer or modal is open so inner scrolling stays native
  useEffect(() => {
    if (drawerOpen || uxNotesOpen) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [drawerOpen, uxNotesOpen]);

  useEffect(() => {
    injectJsonLd(location.pathname);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  // Quietly warm the cart drawer images once idle so the drawer opens with zero pop-in.
  useEffect(() => {
    const id = window.setTimeout(() => {
      const base = import.meta.env.BASE_URL;
      ['assets/cart-solo-200.webp', 'assets/cart-family-350.webp'].forEach((src) => {
        const img = new Image();
        img.src = `${base}${src}`;
      });
    }, 600);
    return () => window.clearTimeout(id);
  }, []);

  const pushToast = useCallback((message: string, tone: ToastTone = 'info') => {
    toastCounter.current += 1;
    const id = `toast-${toastCounter.current}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToCart = useCallback(
    (variantId: VariantId) => {
      setCartItems((prev) => {
        const existing = prev.find((item) => item.variantId === variantId);
        if (existing) {
          return prev.map((item) =>
            item.variantId === variantId
              ? { ...item, qty: Math.min(10, item.qty + 1) }
              : item,
          );
        }
        return [...prev, { variantId, qty: 1 }];
      });
      pushToast(`Added Semb No. 1 (${formatVariantLabel(variantId)}) to cart`, 'success');
    },
    [pushToast],
  );

  const updateQty = useCallback((variantId: VariantId, nextQty: number) => {
    if (nextQty < 1 || nextQty > 10) return;
    setCartItems((prev) =>
      prev.map((item) => (item.variantId === variantId ? { ...item, qty: nextQty } : item)),
    );
  }, []);

  const removeItem = useCallback(
    (variantId: VariantId) => {
      setCartItems((prev) => prev.filter((item) => item.variantId !== variantId));
      pushToast(`Removed ${formatVariantLabel(variantId)} from cart`, 'info');
    },
    [pushToast],
  );

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const openDrawer = (method?: PaymentMethod) => {
    lastTriggerRef.current = document.activeElement as HTMLElement | null;
    if (method) setPaymentMethod(method);
    setDrawerOpen(true);
  };

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    window.setTimeout(() => {
      lastTriggerRef.current?.focus();
    }, 20);
  }, []);

  const openUxNotes = () => {
    lastTriggerRef.current = document.activeElement as HTMLElement | null;
    setUxNotesOpen(true);
  };

  const closeUxNotes = useCallback(() => {
    setUxNotesOpen(false);
    window.setTimeout(() => {
      lastTriggerRef.current?.focus();
    }, 20);
  }, []);

  const handleBuyUpi = (variantId: VariantId = selectedVariant) => {
    addToCart(variantId);
    openDrawer('upi');
  };

  const handleBuyCod = (variantId: VariantId = selectedVariant) => {
    addToCart(variantId);
    openDrawer('cod');
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="flex min-h-[100svh] flex-col bg-canvas text-ink-primary">
      <Header
        cartCount={cartCount}
        onOpenCart={() => openDrawer()}
        onOpenUxNotes={openUxNotes}
      />

      <AnimatePresence mode="wait">
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1"
        >
          <Suspense fallback={<RouteFallback />}>
            <Routes location={location}>
              <Route
                path="/"
                element={
                  <HomePage
                    selectedVariant={selectedVariant}
                    onSelectVariant={setSelectedVariant}
                    onVerifiedPincode={setVerifiedPincode}
                    onBuyUpi={handleBuyUpi}
                    onBuyCod={handleBuyCod}
                    onOpenUxNotes={openUxNotes}
                  />
                }
              />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/pricing" element={<PricingPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/refund" element={<RefundPage />} />
            </Routes>
          </Suspense>
        </motion.main>
      </AnimatePresence>

      <CheckoutDrawer
        open={drawerOpen}
        items={cartItems}
        initialPincode={verifiedPincode}
        paymentMethod={paymentMethod}
        onChangePaymentMethod={setPaymentMethod}
        onAddItem={addToCart}
        onUpdateQty={updateQty}
        onRemoveItem={removeItem}
        onClearCart={clearCart}
        onClose={closeDrawer}
        onNotify={pushToast}
      />

      <UxNotesModal open={uxNotesOpen} onClose={closeUxNotes} />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <CookieBanner />
      <Preloader />
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <AppShell />
        </BrowserRouter>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
