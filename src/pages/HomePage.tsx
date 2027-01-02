import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CreditCard, MapPin, Package } from 'lucide-react';
import { Experience } from '../components/Experience';
import { HeroBuyBox } from '../components/HeroBuyBox';
import sembData from '../data/sembData.json';
import { formatINR, getVariant, type VariantId } from '../lib/pricing';
import { assetUrl } from '../lib/assetUrl';
import { FAQS } from '../data/faqs';

interface HomePageProps {
  selectedVariant: VariantId;
  onSelectVariant: (id: VariantId) => void;
  onVerifiedPincode: (pin: string) => void;
  onBuyUpi: (variantId?: VariantId) => void;
  onBuyCod: (variantId?: VariantId) => void;
  onOpenUxNotes: () => void;
}

const BREW_STEPS = [
  {
    code: '01',
    title: 'Add medium-fine coffee',
    image: 'assets/step-01-grounds.webp',
    alt: 'Freshly ground dark South Indian filter coffee inside the spun-brass upper chamber',
    body: 'Fill upper chamber with 18 to 24 g of South Indian filter blend. Tap level without tamping hard.',
  },
  {
    code: '02',
    title: 'Pour 92°C water and press',
    image: 'assets/step-02-plunger.webp',
    alt: 'Brass plunger disc and central rod lowered gently onto the coffee bed',
    body: 'Rest the plunger disc on top of the coffee bed, pour hot water evenly, and place the turned lid on.',
  },
  {
    code: '03',
    title: 'Steep 12 to 15 minutes',
    image: 'assets/step-03-decoction.webp',
    alt: 'Thick dark coffee decoction collecting inside the hand-tinned lower vessel',
    body: 'Collect thick decoction inside the tinned lower vessel, then pour into hot milk or warm water.',
  },
] as const;

const DISPATCH_STEPS = [
  {
    code: '04',
    title: 'Check pincode ETA',
    icon: MapPin,
    body: 'Enter any 6-digit Indian pincode in the buy box to verify estimated delivery days before adding to cart.',
  },
  {
    code: '05',
    title: 'Choose UPI or verified COD',
    icon: CreditCard,
    body: 'Save ₹100 automatically with UPI, or keep Cash on Delivery with the upfront ₹49 fee and WhatsApp confirmation.',
  },
  {
    code: '06',
    title: 'Ships within 24 hours',
    icon: Package,
    body: 'Orders packed in plastic-free sleeves and dispatch with tracking updates across serviceable Indian zones.',
  },
] as const;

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
      {/* 0. Persistent 3D Semb Kaapi Hero → Exploded Anatomy → Morning Decoction Stage */}
      <Experience />

      {/* 1. Dark Espresso Buy-Box (stacking context open so live z-20 3D brewer shows over bg and behind CTA) */}
      <HeroBuyBox
        selectedVariant={selectedVariant}
        onSelectVariant={onSelectVariant}
        onVerifiedPincode={onVerifiedPincode}
        onBuyUpi={onBuyUpi}
        onBuyCod={onBuyCod}
      />

      {/* 2..3: Solid z-30 Warm Ivory editorial storefront slides cleanly over the z-20 <Canvas> */}
      <div className="relative z-30 bg-[#F5F1E8] text-[#1C140E]">

        {/* 2. Problem Header + Visual Two-Track Narrative Timeline (Warm Unbleached Ivory) */}
        <section
          id="specs"
          aria-label="Engineering problem and visual brewing & dispatch timeline"
          className="border-b border-[#1C140E]/15 bg-[#F5F1E8] py-16 md:py-24"
          style={{
            fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
          }}
        >
          <div className="mx-auto w-full max-w-[1440px] px-6 md:px-12 2xl:px-[88px]">
            {/* Top Row: Two Leaks (45% Headline | 55% Split Hairline Columns) */}
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <h2
                  className="text-[30px] leading-[1.14] font-semibold tracking-[-0.02em] text-[#1C140E] sm:text-[34px] md:text-[38px]"
                  style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                >
                  Two leaks ruin most Indian hardware product pages before
                  checkout.
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-0 lg:col-span-7">
                <div className="sm:border-r sm:border-[#1C140E]/15 sm:pr-8">
                  <h3 className="text-[15.5px] font-semibold text-[#1C140E]">
                    Hardware leak: thin ~0.5 mm walls
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-[#4F4236]">
                    Thin ~0.5 mm filters dent easily, shed brass taste, and
                    wobble on kitchen counters.
                  </p>
                </div>

                <div className="sm:pl-8">
                  <h3 className="text-[15.5px] font-semibold text-[#1C140E]">
                    Checkout leak: hidden fees & COD loss
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.6] text-[#4F4236]">
                    Unclear delivery dates and buried UPI options drive failed
                    doorstep delivery attempts.
                  </p>
                </div>
              </div>
            </div>

            {/* Full-Width Horizontal Hairline Divider */}
            <div className="my-12 h-px w-full bg-[#1C140E]/15 md:my-14" aria-hidden="true" />

            {/* Track A: Brewing (01 — 03) with circular macro studio photos & directional arrows */}
            <div>
              <p className="num-code text-[11.5px] font-medium tracking-[0.18em] text-[#8C6F47] uppercase">
                Track A / Brewing
              </p>

              <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:gap-5">
                {BREW_STEPS.map((step, idx) => (
                  <div key={step.code} className="contents">
                    <div className="flex items-start gap-5">
                      <div className="h-[88px] w-[88px] shrink-0 overflow-hidden rounded-full border border-[#1C140E]/14 bg-[#EDE6D8] sm:h-[96px] sm:w-[96px]">
                        <img
                          src={assetUrl(step.image)}
                          alt={step.alt}
                          width={512}
                          height={512}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 pt-0.5">
                        <h3 className="text-[15px] leading-[1.3] font-semibold text-[#1C140E]">
                          <span className="num-code mr-1.5 text-[#8C6F47]">{step.code} —</span>
                          {step.title}
                        </h3>
                        <p className="mt-2 text-[13.5px] leading-[1.58] text-[#4F4236]">
                          {step.body}
                        </p>
                      </div>
                    </div>

                    {idx < BREW_STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="hidden items-center justify-center pt-9 text-[#8C6F47]/70 lg:flex"
                      >
                        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Subtle Dashed Horizontal Divider */}
            <div
              className="my-12 w-full border-t border-dashed border-[#1C140E]/20 md:my-14"
              aria-hidden="true"
            />

            {/* Track B: Dispatch (04 — 06) with crisp minimalist icons & directional arrows */}
            <div>
              <p className="num-code text-[11.5px] font-medium tracking-[0.18em] text-[#8C6F47] uppercase">
                Track B / Dispatch
              </p>

              <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:gap-5">
                {DISPATCH_STEPS.map((step, idx) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.code} className="contents">
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#8C6F47]/35 bg-[#EFE9DC]/65 text-[#7A5B2B]">
                          <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1 pt-0.5">
                          <h3 className="text-[15px] leading-[1.3] font-semibold text-[#1C140E]">
                            <span className="num-code mr-1.5 text-[#8C6F47]">{step.code} —</span>
                            {step.title}
                          </h3>
                          <p className="mt-2 text-[13.5px] leading-[1.58] text-[#4F4236]">
                            {step.body}
                          </p>
                        </div>
                      </div>

                      {idx < DISPATCH_STEPS.length - 1 && (
                        <div
                          aria-hidden="true"
                          className="hidden items-center justify-center pt-3.5 text-[#8C6F47]/70 lg:flex"
                        >
                          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Row 2 — Specification sheets + Owner's manual & dark bottom CTA */}
        <section
          aria-label="Specification sheets and frequently asked questions"
          className="bg-[#F5F1E8] py-14 md:py-20"
          style={{
            fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
          }}
        >
          <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 items-start gap-12 px-6 md:px-12 lg:grid-cols-12 lg:gap-14 2xl:px-[88px]">
            {/* Left column: Specification sheets + macro photo + 3 compact ledger tables */}
            <div className="lg:col-span-6">
              <h2
                className="text-[26px] leading-[1.14] font-normal tracking-[-0.015em] text-[#1C140E] md:text-[30px]"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                Specification sheets
              </h2>
              <p className="mt-2 text-[13.5px] text-[#4F4236]">
                Every dimension, alloy wall thickness, and shipping fee disclosed
                before checkout opens.
              </p>

              <div className="mt-6 grid grid-cols-1 items-start gap-6 sm:grid-cols-[200px_1fr] xl:grid-cols-[225px_1fr]">
                {/* Macro photo */}
                <figure className="m-0">
                  <div className="aspect-square w-full overflow-hidden rounded-[8px] border border-[#1C140E]/14 bg-[#E6DDD0]">
                    <img
                      src={assetUrl('frames/thumb-filter-base.webp')}
                      alt="Close-up overhead macro of the 0.8 mm precision gravity perforation grid"
                      width={1200}
                      height={1200}
                      loading="lazy"
                      className="h-full w-full object-cover mix-blend-multiply"
                    />
                  </div>
                  <figcaption className="mt-2 text-[11.5px] text-[#5C4E41]">
                    Close-up 0.8 mm precision gravity grid
                  </figcaption>
                </figure>

                {/* 3 compact hairline ledger tables */}
                <div className="flex flex-col gap-6 text-[12.5px]">
                  <div>
                    <h3 className="font-semibold text-[#1C140E]">
                      Capacity and pricing
                    </h3>
                    <table className="mt-2 w-full border-collapse border-t border-b border-[#1C140E]/20 text-left">
                      <thead>
                        <tr className="border-b border-[#1C140E]/14 text-[#5C4E41]">
                          <th className="py-1.5 pr-2 font-medium">Measure</th>
                          <th className="py-1.5 pr-2 text-right font-medium">200 ml</th>
                          <th className="py-1.5 text-right font-medium">350 ml</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1C140E]/10 text-[#4F4236]">
                        <tr>
                          <td className="py-1.5 pr-2">Weight</td>
                          <td className="num-price py-1.5 pr-2 text-right text-[#1C140E]">540 g</td>
                          <td className="num-price py-1.5 text-right text-[#1C140E]">720 g</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 pr-2">Serves</td>
                          <td className="py-1.5 pr-2 text-right text-[#1C140E]">2–3 cups</td>
                          <td className="py-1.5 text-right text-[#1C140E]">4–5 cups</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 pr-2">MRP</td>
                          <td className="num-price py-1.5 pr-2 text-right text-[#1C140E]">{formatINR(2490)}</td>
                          <td className="num-price py-1.5 text-right text-[#1C140E]">{formatINR(3190)}</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 pr-2">UPI Price</td>
                          <td className="num-price py-1.5 pr-2 text-right font-medium text-[#7A5B2B]">{formatINR(2390)}</td>
                          <td className="num-price py-1.5 text-right font-medium text-[#7A5B2B]">{formatINR(3090)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#1C140E]">
                      Thin-gauge filter vs Semb No. 1
                    </h3>
                    <table className="mt-2 w-full border-collapse border-t border-b border-[#1C140E]/20 text-left">
                      <tbody className="divide-y divide-[#1C140E]/10 text-[#4F4236]">
                        <tr>
                          <td className="py-1.5 pr-2">Wall thickness</td>
                          <td className="py-1.5 pr-2 text-right">~0.5 mm</td>
                          <td className="py-1.5 text-right text-[#1C140E]">1.4 mm spun brass</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 pr-2">Interior lining</td>
                          <td className="py-1.5 pr-2 text-right">Unlined</td>
                          <td className="py-1.5 text-right text-[#1C140E]">Hand-tinned kalai</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 pr-2">Counter stability</td>
                          <td className="py-1.5 pr-2 text-right">Bare rim</td>
                          <td className="py-1.5 text-right text-[#1C140E]">Silicone grip ring</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 pr-2">COD disclosure</td>
                          <td className="py-1.5 pr-2 text-right">Hidden fees</td>
                          <td className="py-1.5 text-right text-[#1C140E]">{formatINR(variant.codFee)} upfront</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#1C140E]">
                      Shipping and returns
                    </h3>
                    <dl className="mt-2 divide-y divide-[#1C140E]/10 border-t border-b border-[#1C140E]/20 text-[#4F4236]">
                      <div className="flex justify-between gap-2 py-1.5">
                        <dt>Prepaid orders (UPI, Cards)</dt>
                        <dd className="font-medium text-[#7A5B2B]">Free shipping</dd>
                      </div>
                      <div className="flex justify-between gap-2 py-1.5">
                        <dt>Cash on Delivery fee</dt>
                        <dd className="num-price font-medium text-[#7A5B2B]">{formatINR(variant.codFee)} upfront</dd>
                      </div>
                      <div className="flex justify-between gap-2 py-1.5">
                        <dt>Return window (unused)</dt>
                        <dd className="text-[#1C140E]">7 days from delivery</dd>
                      </div>
                      <div className="flex justify-between gap-2 py-1.5">
                        <dt>Refund processing timeline</dt>
                        <dd className="text-[#1C140E]">5–7 business days</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column: Owner's manual (6 SEO FAQs) + dark espresso bottom CTA card */}
            <div id="faq" className="lg:col-span-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1C140E]/20 pb-3">
                <h2
                  className="text-[26px] leading-[1.14] font-normal tracking-[-0.015em] text-[#1C140E] md:text-[30px]"
                  style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                >
                  Owner’s manual and orders
                </h2>
                <span className="text-[12px] text-[#5C4E41]">
                  Six plain answers, open on the page
                </span>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
                {FAQS.map((item) => (
                  <article key={item.question} className="border-t border-[#B8914A]/65 pt-3">
                    <h2 className="text-[13.5px] leading-[1.35] font-semibold text-[#1C140E]">
                      {item.question}
                    </h2>
                    <p className="mt-1.5 text-[12.5px] leading-[1.58] text-[#4F4236]">
                      {item.answer}
                    </p>
                  </article>
                ))}
              </div>

              {/* Compact dark espresso closing CTA bar */}
              <div className="mt-8 flex flex-col justify-between gap-5 rounded-[8px] bg-[#241A13] px-6 py-5 text-[#F5EFE4] sm:flex-row sm:items-center">
                <div>
                  <h3 className="max-w-[30ch] text-[15.5px] leading-[1.35] font-medium text-[#F5EFE4]">
                    Brew thicker decoction with upfront pricing and zero
                    checkout surprises.
                  </h3>
                  <button
                    type="button"
                    onClick={onOpenUxNotes}
                    className="learn-more-link mt-2 inline-flex items-center gap-1 text-[12px] text-[#C8B598] hover:text-[#F5EFE4]"
                  >
                    <span>Inspect Anti-RTO margin notes</span>
                    <ArrowRight className="learn-more-arrow h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex shrink-0 flex-col items-stretch gap-1 sm:items-end">
                  <button
                    type="button"
                    onClick={() => onBuyUpi(selectedVariant)}
                    className="num-price h-11 rounded-[6px] bg-[#8C6F47] px-5 text-[13.5px] font-medium text-[#F5EFE4] whitespace-nowrap transition-colors hover:bg-[#A38457]"
                  >
                    Buy with UPI — {formatINR(upiPrice)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onBuyCod(selectedVariant)}
                    className="text-center text-[11.5px] text-[#D8CEC0]/80 underline decoration-[#C8B598]/40 underline-offset-4 whitespace-nowrap hover:text-[#F5EFE4] sm:text-right"
                  >
                    Cash on Delivery (+{formatINR(variant.codFee)})
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quiet single-line footer strip */}
        <footer className="border-t border-[#1C140E]/15 bg-[#F5F1E8] px-6 py-5 text-[12px] text-[#5C4E41]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-2 md:px-6 2xl:px-[64px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span
                className="font-serif font-semibold tracking-[0.12em] text-[#1C140E]"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                SEMB
              </span>
              <span>Build Notes by S A Sanush [SA][SK]</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Link to="/about" className="hover:text-[#1C140E]">About</Link>
              <Link to="/pricing" className="hover:text-[#1C140E]">Pricing</Link>
              <Link to="/privacy" className="hover:text-[#1C140E]">Privacy</Link>
              <Link to="/terms" className="hover:text-[#1C140E]">Terms</Link>
              <Link to="/refund" className="hover:text-[#1C140E]">Refunds</Link>
              <Link to="/contact" className="hover:text-[#1C140E]">Contact</Link>
              <span className="num-code text-[#5C4E41]/80">2027 CONCEPT</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
