import { LegalLayout } from '../components/LegalLayout';
import sembData from '../data/sembData.json';

export function AboutPage() {
  return (
    <LegalLayout
      title="About SEMB"
      metaDescription="Overview of the Semb No. 1 brass filter coffee brewer concept storefront."
    >
      <p>
        {sembData.brand.product} is an original hardware concept exploring transparent,
        UPI-first e-commerce for Indian home brewers.
      </p>
      <p>
        Full brand narrative, material specifications, and concept build credits will be
        expanded during the Phase 4 documentation pass.
      </p>
    </LegalLayout>
  );
}
