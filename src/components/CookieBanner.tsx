import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const COOKIE_KEY = 'semb-cookie-consent';

type ConsentValue = 'accepted' | 'declined' | null;

function readConsent(): ConsentValue {
  if (typeof window === 'undefined') return null;
  const val = window.localStorage.getItem(COOKIE_KEY);
  return val === 'accepted' || val === 'declined' ? val : null;
}

/**
 * Blocks any non-essential third-party scripts until explicit opt-in.
 */
export function CookieBanner() {
  const [consent, setConsent] = useState<ConsentValue>(readConsent);

  if (consent !== null) return null;

  const choose = (value: 'accepted' | 'declined') => {
    window.localStorage.setItem(COOKIE_KEY, value);
    setConsent(value);
  };

  return (
    <aside
      aria-label="Cookie preferences"
      className="fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-[680px] rounded-[8px] border border-border-strong bg-canvas p-4 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-sm text-ink-secondary">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-action-upi" aria-hidden="true" />
          <p>
            No analytics or third-party scripts load until you opt in. Read the{' '}
            <Link
              to="/privacy"
              className="font-medium text-ink-primary underline decoration-border-strong underline-offset-4 hover:text-action-upi"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => choose('declined')}
            className="h-9 rounded-[4px] border border-border-strong px-3 text-sm font-medium text-ink-primary hover:bg-surface-hover whitespace-nowrap"
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => choose('accepted')}
            className="h-9 rounded-[4px] bg-action-upi px-3 text-sm font-medium text-action-ink hover:bg-action-hover whitespace-nowrap"
          >
            Accept
          </button>
        </div>
      </div>
    </aside>
  );
}
