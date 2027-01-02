import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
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
    title: 'Add medium-fine coffee',
    image: 'assets/step-01-grounds.webp',
    alt: 'Freshly ground dark South Indian filter coffee inside the spun-brass upper chamber',
    body: 'Fill upper chamber with 18 to 24 g of South Indian filter blend. Tap level without tamping hard.',
  },
  {
    title: 'Pour 92°C water and press',
    image: 'assets/step-02-plunger.webp',
    alt: 'Brass plunger disc and central rod lowered gently onto the coffee bed',
    body: 'Rest the plunger disc on top of the coffee bed, pour hot water evenly, and place the turned lid on.',
  },
  {
    title: 'Steep 12 to 15 minutes',
    image: 'assets/step-03-decoction.webp',
    alt: 'Thick dark coffee decoction collecting inside the hand-tinned lower vessel',
    body: 'Collect thick decoction inside the tinned lower vessel, then pour into hot milk or warm water.',
  },
] as const;

const DISPATCH_STEPS = [
  {
    title: 'Check pincode ETA',
    body: 'Enter any 6-digit Indian pincode in the buy box to verify estimated delivery days before adding to cart.',
  },
  {
    title: 'Choose UPI or verified COD',
    body: 'Save ₹100 automatically with UPI, or keep Cash on Delivery with the upfront ₹49 fee and WhatsApp confirmation.',
  },
  {
    title: 'Ships within 24 hours',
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
          className="bg-[#F5F1E8] py-12 md:py-16 lg:py-20"
          style={{
            fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
          }}
        >
          <div className="mx-auto w-full max-w-[1680px] px-6 md:px-10 lg:px-14 2xl:px-16">
            {/* Top Row: Two Leaks — shares the exact 3-column grid with Brewing & Dispatch below */}
            <div className="grid grid-cols-1 items-start gap-8 md:gap-10 lg:grid-cols-3 lg:items-center">
              <div>
                <h2 className="text-[32px] leading-[1.08] font-medium tracking-[-0.025em] text-[#1C140E] sm:text-[38px] md:text-[42px] xl:text-[48px]">
                  Two leaks ruin most Indian hardware product pages before
                  checkout.
                </h2>
              </div>

              <div>
                <h3 className="text-[19px] leading-[1.25] font-semibold text-[#1C140E] md:text-[21px]">
                  Hardware leak: thin ~0.5 mm walls
                </h3>
                <p className="mt-3 text-[16px] leading-[1.58] text-[#4F4236] md:text-[17px]">
                  Thin ~0.5 mm filters dent easily, shed brass taste, and wobble
                  on kitchen counters.
                </p>
              </div>

              <div>
                <h3 className="text-[19px] leading-[1.25] font-semibold text-[#1C140E] md:text-[21px]">
                  Checkout leak: hidden fees & COD loss
                </h3>
                <p className="mt-3 text-[16px] leading-[1.58] text-[#4F4236] md:text-[17px]">
                  Unclear delivery dates and buried UPI options drive failed
                  doorstep delivery attempts.
                </p>
              </div>
            </div>

            {/* Brewing steps — circular macro studio photos on open 3-column grid */}
            <div className="mt-12 md:mt-14">
              <h3 className="text-[22px] font-medium tracking-[-0.015em] text-[#1C140E] md:text-[26px]">
                Brewing on your counter
              </h3>

              <div className="mt-6 grid grid-cols-1 gap-8 md:gap-10 lg:grid-cols-3">
                {BREW_STEPS.map((step) => (
                  <div key={step.title} className="flex items-start gap-5 xl:gap-6">
                    <div className="h-[104px] w-[104px] shrink-0 overflow-hidden rounded-full border border-[#1C140E]/12 bg-[#EDE6D8] sm:h-[116px] sm:w-[116px] xl:h-[132px] xl:w-[132px]">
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
                      <h4 className="text-[18px] leading-[1.25] font-semibold text-[#1C140E] md:text-[19.5px]">
                        {step.title}
                      </h4>
                      <p className="mt-2.5 text-[15.5px] leading-[1.55] text-[#4F4236] md:text-[16.5px]">
                        {step.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order & dispatch steps — clean open 3-column typography aligned flush above */}
            <div className="mt-12 md:mt-14">
              <h3 className="text-[22px] font-medium tracking-[-0.015em] text-[#1C140E] md:text-[26px]">
                Order and dispatch
              </h3>

              <div className="mt-6 grid grid-cols-1 gap-8 md:gap-10 lg:grid-cols-3">
                {DISPATCH_STEPS.map((step) => (
                  <div key={step.title}>
                    <h4 className="text-[18px] leading-[1.25] font-semibold text-[#1C140E] md:text-[19.5px]">
                      {step.title}
                    </h4>
                    <p className="mt-2.5 text-[15.5px] leading-[1.55] text-[#4F4236] md:text-[16.5px]">
                      {step.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Specification sheets — open editorial 3-column grid (zero cards, zero eyebrows, zero badge clutter) */}
        <section
          aria-label="Specification sheets"
          className="bg-[#F5F1E8] pt-8 pb-16 md:pt-12 md:pb-24"
          style={{
            fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
          }}
        >
          <div className="mx-auto w-full max-w-[1680px] px-6 md:px-10 lg:px-14 2xl:px-16">
            <div>
              <h2 className="text-[32px] leading-[1.1] font-medium tracking-[-0.02em] text-[#1C140E] sm:text-[36px] md:text-[42px]">
                Specification sheets
              </h2>
              <p className="mt-2.5 max-w-[56ch] text-[15.5px] leading-[1.55] text-[#4F4236]">
                Every dimension, alloy wall thickness, and shipping fee disclosed
                before checkout.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-3 lg:gap-12">
              {/* Column 1 — Clean macro photo */}
              <div>
                <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1C140E]">
                  0.8 mm precision gravity grid
                </h3>

                <figure className="m-0 mt-4">
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-[6px] bg-[#E3DBCC]">
                    <img
                      src={assetUrl('frames/thumb-filter-base.webp')}
                      alt="Close-up overhead macro of the 0.8 mm calibrated gravity perforation grid inside the 1.4 mm spun brass wall"
                      width={1200}
                      height={1200}
                      loading="lazy"
                      className="h-full w-full object-cover mix-blend-multiply"
                    />
                  </div>
                  <figcaption className="mt-3 text-[13.5px] leading-[1.5] text-[#5E5348]">
                    Close-up: 0.8 mm calibrated concentric perforations inside a
                    1.4 mm spun brass wall.
                  </figcaption>
                </figure>
              </div>

              {/* Column 2 — Capacity and pricing */}
              <div>
                <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1C140E]">
                  Capacity and pricing
                </h3>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[14px]">
                    <thead>
                      <tr className="border-b border-[#1C140E]/15 text-[#5E5348]">
                        <th className="py-2 pr-3 font-medium">Measure</th>
                        <th
                          className={`px-3 py-2 text-right font-semibold ${
                            selectedVariant === '200ml'
                              ? 'text-[#1C140E] underline decoration-[#8C6F47] decoration-2 underline-offset-8'
                              : 'text-[#5E5348]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectVariant('200ml')}
                            className="w-full text-right"
                          >
                            200 ml
                          </button>
                        </th>
                        <th
                          className={`py-2 pl-3 text-right font-semibold ${
                            selectedVariant === '350ml'
                              ? 'text-[#1C140E] underline decoration-[#8C6F47] decoration-2 underline-offset-8'
                              : 'text-[#5E5348]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectVariant('350ml')}
                            className="w-full text-right"
                          >
                            350 ml
                          </button>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="text-[#4F4236]">
                      {(
                        [
                          { label: 'Weight', a: '540 g', b: '720 g', num: true, accent: false },
                          { label: 'Serves', a: '2–3 cups', b: '4–5 cups', num: false, accent: false },
                          { label: 'MRP', a: formatINR(2490), b: formatINR(3190), num: true, accent: false },
                          { label: 'UPI price', a: formatINR(2390), b: formatINR(3090), num: true, accent: true },
                        ] as const
                      ).map((row) => (
                        <tr key={row.label} className="border-b border-[#1C140E]/10">
                          <td className="py-2.5 pr-3 text-[#4F4236]">{row.label}</td>
                          <td
                            className={`px-3 py-2.5 text-right ${row.num ? 'num-price' : ''} ${
                              row.accent ? 'font-semibold text-[#7A5B2B]' : 'text-[#1C140E]'
                            } ${selectedVariant === '200ml' ? 'font-semibold' : ''}`}
                          >
                            {row.a}
                          </td>
                          <td
                            className={`py-2.5 pl-3 text-right ${row.num ? 'num-price' : ''} ${
                              row.accent ? 'font-semibold text-[#7A5B2B]' : 'text-[#1C140E]'
                            } ${selectedVariant === '350ml' ? 'font-semibold' : ''}`}
                          >
                            {row.b}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-6">
                  <h4 className="text-[14.5px] font-semibold text-[#1C140E]">
                    Shipping and returns
                  </h4>
                  <dl className="mt-2.5 divide-y divide-[#1C140E]/10 text-[13.5px] text-[#4F4236]">
                    <div className="flex items-center justify-between gap-3 py-2">
                      <dt>Prepaid shipping</dt>
                      <dd className="font-medium text-[#7A5B2B]">Free across India</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3 py-2">
                      <dt>COD handling fee</dt>
                      <dd className="num-price font-medium text-[#1C140E]">
                        {formatINR(variant.codFee)} flat upfront
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Column 3 — Thin-gauge filter vs Semb No. 1 */}
              <div>
                <h3 className="text-[17px] font-semibold tracking-[-0.01em] text-[#1C140E]">
                  Thin-gauge filter vs Semb No. 1
                </h3>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[13.5px]">
                    <thead>
                      <tr className="border-b border-[#1C140E]/15 text-[#5E5348]">
                        <th className="py-2 pr-2 font-medium">Spec</th>
                        <th className="py-2 pr-2 font-medium">Standard</th>
                        <th className="py-2 text-right font-semibold text-[#1C140E]">
                          Semb No. 1
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1C140E]/10 text-[#4F4236]">
                      {(
                        [
                          {
                            label: 'Wall thickness',
                            std: '~0.5 mm steel/brass',
                            semb: '1.4 mm spun brass',
                          },
                          {
                            label: 'Interior lining',
                            std: 'Untreated / tinless',
                            semb: 'Hand-tinned kalai',
                          },
                          {
                            label: 'Counter stability',
                            std: 'Bare rim (wobbles)',
                            semb: 'Silicone grip ring',
                          },
                          {
                            label: 'COD transparency',
                            std: 'Hidden courier fees',
                            semb: `${formatINR(variant.codFee)} upfront`,
                          },
                          {
                            label: 'Return window',
                            std: 'Unpredictable',
                            semb: '7 days unused returns',
                          },
                        ] as const
                      ).map((row) => (
                        <tr key={row.label}>
                          <td className="py-2.5 pr-2 text-[#5E5348]">{row.label}</td>
                          <td className="py-2.5 pr-2 text-[#5E5348]">{row.std}</td>
                          <td className="py-2.5 text-right font-medium text-[#1C140E]">
                            {row.semb}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Owner's Manual and Orders — Open 3-Column FAQ */}
        <section
          id="faq"
          aria-label="Owner's manual and orders"
          className="bg-[#F5F1E8] pt-6 pb-20 md:pt-8 md:pb-28"
          style={{
            fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
          }}
        >
          <div className="mx-auto w-full max-w-[1680px] px-6 md:px-10 lg:px-14 2xl:px-16">
            <div>
              <h2 className="text-[32px] leading-[1.1] font-medium tracking-[-0.02em] text-[#1C140E] sm:text-[36px] md:text-[42px]">
                Owner’s manual and orders
              </h2>
              <p className="mt-2.5 text-[15.5px] leading-[1.55] text-[#4F4236]">
                Six plain answers, open on the page.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12">
              {/* Column 1: Care and patina */}
              <div>
                <h3 className="text-[16px] font-semibold text-[#7A5B2B]">
                  Care and patina
                </h3>
                <div className="mt-5 space-y-8">
                  {[FAQS[0], FAQS[1]].map((item) => (
                    <article key={item.question}>
                      <h2 className="text-[17.5px] leading-[1.3] font-semibold text-[#1C140E]">
                        {item.question}
                      </h2>
                      <p className="mt-2.5 text-[15px] leading-[1.6] text-[#4F4236]">
                        {item.answer}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              {/* Column 2: Brewing and grind */}
              <div>
                <h3 className="text-[16px] font-semibold text-[#7A5B2B]">
                  Brewing and grind
                </h3>
                <div className="mt-5 space-y-8">
                  {[FAQS[2], FAQS[4]].map((item) => (
                    <article key={item.question}>
                      <h2 className="text-[17.5px] leading-[1.3] font-semibold text-[#1C140E]">
                        {item.question}
                      </h2>
                      <p className="mt-2.5 text-[15px] leading-[1.6] text-[#4F4236]">
                        {item.answer}
                      </p>
                    </article>
                  ))}
                </div>
              </div>

              {/* Column 3: Orders and returns */}
              <div>
                <h3 className="text-[16px] font-semibold text-[#7A5B2B]">
                  Orders and returns
                </h3>
                <div className="mt-5 space-y-8">
                  {[FAQS[3], FAQS[5]].map((item) => (
                    <article key={item.question}>
                      <h2 className="text-[17.5px] leading-[1.3] font-semibold text-[#1C140E]">
                        {item.question}
                      </h2>
                      <p className="mt-2.5 text-[15px] leading-[1.6] text-[#4F4236]">
                        {item.answer}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Closing Dark Espresso CTA Band */}
        <section
          aria-label="Order Semb No. 1"
          className="w-full bg-[#1C140E] py-12 text-[#F5EFE4] md:py-16"
          style={{
            fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
          }}
        >
          <div className="mx-auto flex w-full max-w-[1680px] flex-col justify-between gap-8 px-6 md:px-10 lg:flex-row lg:items-center lg:px-14 2xl:px-16">
            <div>
              <h2 className="max-w-[34ch] text-[24px] leading-[1.2] font-medium tracking-[-0.015em] text-[#F5EFE4] sm:text-[28px] md:text-[32px]">
                Brew thicker decoction with upfront pricing and zero checkout
                surprises.
              </h2>
              <button
                type="button"
                onClick={onOpenUxNotes}
                className="learn-more-link mt-3 inline-flex items-center gap-1.5 text-[13.5px] text-[#C8B598] transition-colors hover:text-[#F5EFE4]"
              >
                <span>Inspect Anti-RTO margin notes</span>
                <ArrowRight className="learn-more-arrow h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex shrink-0 flex-col items-stretch gap-2 lg:items-end">
              <button
                type="button"
                onClick={() => onBuyUpi(selectedVariant)}
                className="num-price h-12 rounded-[4px] bg-[#8C6F47] px-7 text-[15px] font-medium text-[#F5EFE4] whitespace-nowrap transition-colors hover:bg-[#A38457]"
              >
                Buy with UPI — {formatINR(upiPrice)}
              </button>
              <button
                type="button"
                onClick={() => onBuyCod(selectedVariant)}
                className="text-center text-[12.5px] text-[#D8CEC0]/75 whitespace-nowrap transition-colors hover:text-[#F5EFE4] lg:text-right"
              >
                Or Cash on Delivery (+{formatINR(variant.codFee)} upfront)
              </button>
            </div>
          </div>
        </section>

        {/* Minimalist footer strip (zero interpuncts) */}
        <footer className="bg-[#F5F1E8] px-6 py-6 text-[13px] text-[#5E5348] md:px-10 lg:px-14 2xl:px-16">
          <div className="mx-auto flex w-full max-w-[1680px] flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-semibold tracking-[0.08em] text-[#1C140E]">
                SEMB
              </span>
              <span>Build Notes by S A Sanush</span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
              <Link to="/about" className="hover:text-[#1C140E]">About</Link>
              <Link to="/pricing" className="hover:text-[#1C140E]">Pricing</Link>
              <Link to="/privacy" className="hover:text-[#1C140E]">Privacy</Link>
              <Link to="/terms" className="hover:text-[#1C140E]">Terms</Link>
              <Link to="/refund" className="hover:text-[#1C140E]">Refunds</Link>
              <Link to="/contact" className="hover:text-[#1C140E]">Contact</Link>
              <span className="num-code text-[#5E5348]/80">2027 concept</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
