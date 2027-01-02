import { Link } from 'react-router-dom';
import sembData from '../data/sembData.json';

interface FooterProps {
  onOpenUxNotes?: () => void;
}

export function Footer({ onOpenUxNotes }: FooterProps) {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-12 md:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <p className="text-base font-semibold uppercase tracking-tight text-ink-primary">
              {sembData.brand.name}
            </p>
            <p className="mt-3 max-w-[320px] text-sm leading-relaxed text-ink-secondary">
              {sembData.brand.conceptNote}
            </p>
            <address className="mt-4 not-italic text-sm leading-relaxed text-ink-muted">
              <div>{sembData.brand.demoAddress}</div>
              <div className="num-code mt-1 break-words">{sembData.brand.demoEmail}</div>
              <div className="num-code">{sembData.brand.demoPhone}</div>
            </address>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-ink-primary">Store and legal pages</h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              <li>
                <Link to="/about" className="text-ink-secondary hover:text-action-upi">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-ink-secondary hover:text-action-upi">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-ink-secondary hover:text-action-upi">
                  Pricing & Shipping
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-ink-secondary hover:text-action-upi">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-ink-secondary hover:text-action-upi">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/refund" className="text-ink-secondary hover:text-action-upi">
                  Refund Policy
                </Link>
              </li>
              {onOpenUxNotes && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenUxNotes}
                    className="text-left text-ink-secondary hover:text-action-upi"
                  >
                    Why UPI saves ₹100
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div className="rounded-[8px] border border-border bg-canvas p-4">
            <h2 className="text-sm font-semibold text-ink-primary">
              Grievance Officer (DEMO CONCEPT)
            </h2>
            <dl className="mt-2 space-y-1 text-sm text-ink-secondary">
              <div className="flex justify-between gap-2">
                <dt className="text-ink-muted">Desk</dt>
                <dd className="text-right text-ink-primary">
                  {sembData.brand.grievanceOfficer.name}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-muted">Email</dt>
                <dd className="num-code text-right text-ink-primary">
                  {sembData.brand.grievanceOfficer.email}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-ink-muted">Response target</dt>
                <dd className="text-right text-ink-primary">
                  {sembData.brand.grievanceOfficer.responseHours} hours
                </dd>
              </div>
              <div className="pt-1 text-xs text-ink-muted">
                {sembData.brand.grievanceOfficer.reference}
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-10 border-t border-border pt-6 text-xs text-ink-muted">
          <p>
            DEMO CONCEPT — No payments are processed and no physical orders are fulfilled on this
            site. Built with IBM Plex Sans, IBM Plex Mono, Noto Sans, Great Vibes, and Lucide icons.
          </p>
        </div>
      </div>
    </footer>
  );
}
