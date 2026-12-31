import { LegalLayout } from '../components/LegalLayout';

export function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Service"
      metaDescription="Terms of service stub for the Semb No. 1 concept storefront."
    >
      <p>
        SEMB is a fictional hardware concept created strictly for product design and
        front-end engineering demonstration. No binding sales contract is formed here.
      </p>
      <p>
        All mock prices, order identifiers, and delivery timelines are illustrative only.
      </p>
    </LegalLayout>
  );
}
