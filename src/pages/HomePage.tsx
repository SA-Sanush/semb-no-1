import { Suspense, lazy, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Hero } from '../components/Hero';
import { HeroBuyBox } from '../components/HeroBuyBox';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { Footer } from '../components/Footer';
import sembData from '../data/sembData.json';
import { formatINR, getVariant, type VariantId } from '../lib/pricing';
import { FAQS } from '../data/faqs';

const AnatomyScrub = lazy(() =>
  import('../components/AnatomyScrub').then((m) => ({ default: m.AnatomyScrub })),
);

interface HomePageProps {
  selectedVariant: VariantId;
  onSelectVariant: (id: VariantId) => void;
  onVerifiedPincode: (pin: string) => void;
  onBuyUpi: (variantId?: VariantId) => void;
  onBuyCod: (variantId?: VariantId) => void;
  onOpenUxNotes: () => void;
}

export function HomePage({
  selectedVariant,
  onSelectVariant,
  onVerifiedPincode,
  onBuyUpi,
  onBuyCod,
  onOpenUxNotes,
}: HomePageProps) {
  const variant = getVariant(selectedVariant);
  const upiPrice = variant.mrp - variant.upiDiscount;

  useEffect(() => {
    document.title = `${sembData.brand.name} — ${sembData.brand.product} (Concept)`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute(
        'content',
        'Semb No. 1 is a 1.4 mm spun brass, tin-lined South Indian filter coffee brewer concept with upfront UPI-first checkout and transparent pricing.',
      );
    }
  }, []);

  return (
    <div>
      {/* 0. Full-bleed Semb Kaapi 3D Hero */}
      <Hero />

      {/* 1. Product Buy Box */}
      <HeroBuyBox
        selectedVariant={selectedVariant}
        onSelectVariant={onSelectVariant}
        onVerifiedPincode={onVerifiedPincode}
        onBuyUpi={onBuyUpi}
        onBuyCod={onBuyCod}
      />

      {/* 2. Honest Engineering & Material Proof (Zero Fake Reviews) */}
      <section id="proof" className="border-b border-border bg-surface py-10">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 md:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid flex-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="font-semibold text-ink-primary">1.4 mm spun wall</p>
              <p className="text-ink-secondary">Concept gauge specification</p>
            </div>
            <div>
              <p className="font-semibold text-ink-primary">Hand-tinned kalai</p>
              <p className="text-ink-secondary">Food-contact interior lining</p>
            </div>
            <div>
              <p className="font-semibold text-ink-primary">0.8 mm perforations</p>
              <p className="text-ink-secondary">Precision-drilled filter concept</p>
            </div>
            <div>
              <p className="font-semibold text-ink-primary">Free prepaid shipping</p>
              <p className="text-ink-secondary">Across serviceable pincodes</p>
            </div>
          </div>

          <div className="border-t border-border pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <InitialsAvatar />
          </div>
        </div>
      </section>

      {/* 3. Problem Statement */}
      <section id="problem" className="border-b border-border bg-canvas py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1200px] px-4 md:px-8">
          <h2 className="max-w-[680px] text-2xl font-semibold tracking-tight text-ink-primary md:text-3xl">
            Two leaks ruin most Indian hardware product pages before checkout.
          </h2>

          <div className="mt-10 grid gap-8 border-t border-border pt-8 md:grid-cols-2 md:gap-12">
            <div>
              <h3 className="text-lg font-semibold text-ink-primary">The hardware leak</h3>
              <p className="mt-2 text-base leading-relaxed text-ink-secondary">
                Thin ~0.5 mm steel or brass filters dent easily, shed brew heat inside minutes,
                and wobble on wet kitchen counters—producing thin, inconsistent decoction.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-ink-primary">The checkout leak</h3>
              <p className="mt-2 text-base leading-relaxed text-ink-secondary">
                Unclear shipping dates, surprise payment fees, and buried UPI options push
                Indian buyers toward Cash on Delivery, driving failed doorstep attempts and
                return-to-origin freight losses.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Solution / Value (Scroll-scrubbed Blender Assembly + 6 Feature Pairs) */}
      <Suspense
        fallback={
          <section
            id="anatomy"
            className="border-b border-border bg-canvas py-16 md:py-24"
          >
            <div className="mx-auto w-full max-w-[1200px] px-4 text-sm text-ink-muted md:px-8">
              Loading brass assembly viewer...
            </div>
          </section>
        }
      >
        <AnatomyScrub />
      </Suspense>

      {/* 5. How It Works (3 brew + 3 buy/dispatch steps) */}
      <section id="how-it-works" className="border-b border-border bg-surface py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1200px] px-4 md:px-8">
          <h2 className="text-2xl font-semibold tracking-tight text-ink-primary md:text-3xl">
            How it works from pantry counter to doorstep dispatch.
          </h2>

          <div className="mt-10">
            <h3 className="text-base font-semibold text-ink-primary">Brew in 3 steps</h3>
            <ol className="mt-4 grid gap-6 border-t border-border pt-6 md:grid-cols-3">
              <li>
                <p className="font-medium text-ink-primary">Add medium-fine coffee</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  Fill the upper chamber with 18 to 24 g of South Indian filter grind and level
                  gently without tamping hard.
                </p>
              </li>
              <li>
                <p className="font-medium text-ink-primary">Pour 92°C water and press</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  Rest the plunger disc on top of the coffee bed, pour hot water evenly, and
                  place the turned lid back on.
                </p>
              </li>
              <li>
                <p className="font-medium text-ink-primary">Steep 12 to 15 minutes</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  Collect thick decoction inside the tin-lined lower vessel, then pour into hot
                  milk or warm water.
                </p>
              </li>
            </ol>
          </div>

          <div className="mt-12">
            <h3 className="text-base font-semibold text-ink-primary">Buy and dispatch flow</h3>
            <ol className="mt-4 grid gap-6 border-t border-border pt-6 md:grid-cols-3">
              <li>
                <p className="font-medium text-ink-primary">Check pincode ETA</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  Enter any 6-digit Indian pincode in the hero box to verify estimated delivery
                  days before adding to cart.
                </p>
              </li>
              <li>
                <p className="font-medium text-ink-primary">Choose UPI or verified COD</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  Save ₹100 automatically with UPI, or keep Cash on Delivery with the upfront
                  ₹49 fee and WhatsApp confirmation.
                </p>
              </li>
              <li>
                <p className="font-medium text-ink-primary">Ships within 24 hours</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                  Orders pack in plastic-free sleeves and dispatch with tracking updates across
                  serviceable Indian zones.
                </p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* 6. Specs, Comparison, Shipping Ledger & 6 Regex-Verified FAQs */}
      <section id="specs" className="border-b border-border bg-canvas py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1200px] px-4 md:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-ink-primary">
                Variant specifications
              </h2>
              <table className="mt-6 w-full border-collapse border-t border-b border-border text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-ink-primary">
                    <th className="py-3 pr-4 font-medium">Measure</th>
                    <th className="py-3 pr-4 font-medium">200 ml</th>
                    <th className="py-3 font-medium">350 ml</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-ink-secondary">
                  <tr>
                    <td className="py-3 pr-4">Weight</td>
                    <td className="num-price py-3 pr-4 text-ink-primary">540 g</td>
                    <td className="num-price py-3 text-ink-primary">720 g</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4">Yield</td>
                    <td className="py-3 pr-4 text-ink-primary">2–3 decoction cups</td>
                    <td className="py-3 text-ink-primary">4–5 decoction cups</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4">MRP</td>
                    <td className="num-price py-3 pr-4 text-ink-primary">{formatINR(2490)}</td>
                    <td className="num-price py-3 text-ink-primary">{formatINR(3190)}</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4">UPI price</td>
                    <td className="num-price py-3 pr-4 font-medium text-action-upi">
                      {formatINR(2390)}
                    </td>
                    <td className="num-price py-3 font-medium text-action-upi">
                      {formatINR(3090)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-ink-primary">
                Thin-gauge filter vs Semb No. 1
              </h2>
              <table className="mt-6 w-full border-collapse border-t border-b border-border text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-ink-primary">
                    <th className="py-3 pr-4 font-medium">Detail</th>
                    <th className="py-3 pr-4 font-medium">Thin-gauge</th>
                    <th className="py-3 font-medium">Semb No. 1</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-ink-secondary">
                  <tr>
                    <td className="py-3 pr-4">Wall thickness</td>
                    <td className="py-3 pr-4">~0.5 mm</td>
                    <td className="py-3 font-medium text-ink-primary">1.4 mm spun brass</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4">Interior lining</td>
                    <td className="py-3 pr-4">Unlined or thin coat</td>
                    <td className="py-3 font-medium text-ink-primary">Hand-tinned kalai</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4">Counter stability</td>
                    <td className="py-3 pr-4">Bare metal rim</td>
                    <td className="py-3 font-medium text-ink-primary">Silicone grip ring</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4">COD disclosure</td>
                    <td className="py-3 pr-4">Often revealed late</td>
                    <td className="py-3 font-medium text-ink-primary">₹49 shown upfront</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-14">
            <h2 className="text-2xl font-semibold tracking-tight text-ink-primary">
              Shipping and returns ledger
            </h2>
            <dl className="mt-4 divide-y divide-border border-t border-b border-border text-sm">
              <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row">
                <dt className="font-medium text-ink-primary">Prepaid orders (UPI, Cards, Netbanking)</dt>
                <dd className="text-action-upi font-medium">Free shipping</dd>
              </div>
              <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row">
                <dt className="font-medium text-ink-primary">Cash on Delivery handling fee</dt>
                <dd className="num-price text-semantic-warn font-medium">₹49 upfront</dd>
              </div>
              <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row">
                <dt className="font-medium text-ink-primary">Return window (unused condition)</dt>
                <dd className="text-ink-secondary">7 days from delivery</dd>
              </div>
              <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row">
                <dt className="font-medium text-ink-primary">Refund processing timeline</dt>
                <dd className="text-ink-secondary">5–7 business days</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* FAQ Section — 6 exact 12-word regex H2 headings */}
      <section id="faq" className="border-b border-border bg-surface py-16 md:py-24">
        <div className="mx-auto w-full max-w-[920px] px-4 md:px-8">
          <div className="divide-y divide-border border-t border-b border-border">
            {FAQS.map((item) => (
              <div key={item.question} className="py-6">
                <h2 className="text-lg font-semibold leading-snug text-ink-primary md:text-xl">
                  {item.question}
                </h2>
                <p className="mt-2 max-w-[740px] text-base leading-relaxed text-ink-secondary">
                  {item.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Final CTA */}
      <section className="bg-canvas py-16 md:py-24">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start px-4 md:px-8">
          <h2 className="max-w-[700px] text-3xl font-semibold tracking-tight text-ink-primary md:text-4xl">
            Brew thicker decoction with upfront pricing and zero checkout surprises.
          </h2>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => onBuyUpi(selectedVariant)}
              className="cta-primary px-6 text-base font-medium"
            >
              Buy with UPI — {formatINR(upiPrice)}
            </button>
            <button
              type="button"
              onClick={() => onBuyCod(selectedVariant)}
              className="text-sm font-medium text-ink-secondary underline decoration-border-strong underline-offset-4 hover:text-ink-primary whitespace-nowrap"
            >
              Or Cash on Delivery (+₹49)
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenUxNotes}
            className="learn-more-link mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-action-upi hover:underline underline-offset-4 whitespace-nowrap"
          >
            <span>Inspect Anti-RTO margin notes</span>
            <ArrowRight className="learn-more-arrow h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      <Footer onOpenUxNotes={onOpenUxNotes} />
    </div>
  );
}
