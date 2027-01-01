import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastTone = 'success' | 'info' | 'error';

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

function ToneIcon({ tone }: { tone: ToastTone }) {
  if (tone === 'success') {
    return <CheckCircle2 className="h-4 w-4 shrink-0 text-action-upi" aria-hidden="true" />;
  }
  if (tone === 'error') {
    return <AlertCircle className="h-4 w-4 shrink-0 text-semantic-err" aria-hidden="true" />;
  }
  return <Info className="h-4 w-4 shrink-0 text-ink-secondary" aria-hidden="true" />;
}

/**
 * Stacked notifications: compress when idle, expand on hover/click/focus,
 * and exit faster (140ms) than entrance (260ms) per Reel 9 #6 & Reel 10 #17.
 */
export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  const [expanded, setExpanded] = useState(false);

  const visible = toasts.slice(-4);

  return (
    <div
      aria-live="polite"
      aria-relevant="additions"
      onMouseEnter={() => {
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          setExpanded(true);
        }
      }}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={() => setExpanded(false)}
      onClick={() => {
        if (visible.length > 1) setExpanded((v) => !v);
      }}
      className="fixed bottom-20 left-4 z-50 flex w-[calc(100vw-32px)] max-w-[340px] flex-col items-start md:bottom-6"
    >
      <AnimatePresence initial={false} mode="popLayout">
        {visible.map((toast, idx) => {
          const fromNewest = visible.length - 1 - idx;
          const offsetY = expanded ? 0 : fromNewest * -10;
          const scale = expanded ? 1 : Math.max(0.92, 1 - fromNewest * 0.035);
          const marginBottom = expanded ? 8 : fromNewest === 0 ? 0 : -52;

          return (
            <motion.div
              key={toast.id}
              layout
              role={toast.tone === 'error' ? 'alert' : 'status'}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{
                opacity: expanded || fromNewest < 3 ? 1 : 0.72,
                y: offsetY,
                scale,
              }}
              exit={{
                opacity: 0,
                y: 10,
                scale: 0.94,
                transition: { duration: 0.14, ease: 'easeIn' },
              }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              style={{
                zIndex: 10 + idx,
                marginBottom,
              }}
              className="flex w-full items-center justify-between gap-2.5 rounded-[8px] border border-border-strong bg-canvas px-3.5 py-2.5 text-sm text-ink-primary shadow-sm"
            >
              <div className="flex min-w-0 items-center gap-2">
                <motion.span
                  key={`${toast.id}-${toast.tone}`}
                  initial={{ scale: 0.8, filter: 'blur(2px)' }}
                  animate={{ scale: 1, filter: 'blur(0px)' }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex"
                >
                  <ToneIcon tone={toast.tone} />
                </motion.span>
                <span className="truncate font-medium">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDismiss(toast.id);
                }}
                aria-label="Dismiss notification"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] text-ink-muted hover:bg-surface-hover hover:text-ink-primary"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
