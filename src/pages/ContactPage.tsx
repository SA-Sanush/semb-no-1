import { LegalLayout } from '../components/LegalLayout';
import sembData from '../data/sembData.json';

export function ContactPage() {
  return (
    <LegalLayout
      title="Contact & Grievance Desk"
      metaDescription="Demo studio contact details and IT Rules 2021 Grievance Officer placeholder for SEMB."
    >
      <dl className="divide-y divide-border border-t border-b border-border text-sm">
        <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
          <dt className="text-ink-muted">Demo address</dt>
          <dd className="text-ink-primary">{sembData.brand.demoAddress}</dd>
        </div>
        <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
          <dt className="text-ink-muted">Email</dt>
          <dd className="num-code text-ink-primary">{sembData.brand.demoEmail}</dd>
        </div>
        <div className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between">
          <dt className="text-ink-muted">Phone</dt>
          <dd className="num-code text-ink-primary">{sembData.brand.demoPhone}</dd>
        </div>
      </dl>
      <p>
        This route stub reserves space for the validated contact form with explicit
        un-prechecked consent and the IT Rules, 2021 Grievance Officer disclosure.
      </p>
    </LegalLayout>
  );
}
