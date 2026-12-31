import { LegalLayout } from '../components/LegalLayout';
import sembData from '../data/sembData.json';
import { formatINR } from '../lib/pricing';

export function PricingPage() {
  return (
    <LegalLayout
      title="Pricing & Shipping"
      metaDescription="Transparent variant pricing, UPI instant discount, COD handling fee, and shipping estimates for Semb No. 1."
    >
      <p>
        Every fee is displayed prior to checkout. Prepaid orders receive free shipping and an
        instant discount on UPI; Cash on Delivery includes an upfront handling fee.
      </p>
      <table className="w-full border-collapse border-t border-b border-border text-left text-sm">
        <thead>
          <tr className="border-b border-border text-ink-primary">
            <th className="py-3 pr-4 font-medium">Variant</th>
            <th className="py-3 pr-4 font-medium">MRP</th>
            <th className="py-3 pr-4 font-medium">UPI Price</th>
            <th className="py-3 font-medium">COD Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {sembData.variants.map((variant) => (
            <tr key={variant.id}>
              <td className="py-3 pr-4 text-ink-primary">{variant.label}</td>
              <td className="num-price py-3 pr-4">{formatINR(variant.mrp)}</td>
              <td className="num-price py-3 pr-4 font-medium text-action-upi">
                {formatINR(variant.mrp - variant.upiDiscount)}
              </td>
              <td className="num-price py-3 text-semantic-warn">
                {formatINR(variant.mrp + variant.codFee)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </LegalLayout>
  );
}
