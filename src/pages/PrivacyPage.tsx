import { LegalLayout } from '../components/LegalLayout';

export function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      metaDescription="Privacy notice stub aligned with DPDP Act 2023 data minimization principles."
    >
      <p>
        This concept demo collects no personal information on a backend server. In a live
        deployment, checkout fields are limited to name, mobile number, pincode, address, and
        optional landmark.
      </p>
      <p>
        No non-essential tracking scripts run before explicit cookie consent is recorded.
      </p>
    </LegalLayout>
  );
}
