import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Experience } from '../components/Experience';
import { HeroBuyBox } from '../components/HeroBuyBox';
import { InitialsAvatar } from '../components/InitialsAvatar';
import { Footer } from '../components/Footer';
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
      {/* 0. Persistent 3D Semb Kaapi Hero → Exploded Anatomy → Let It Bloom Pour Stage */}
      <Experience />

      {/* 1..7: Solid z-30 storefront sections slide cleanly over the pinned 3D stage */}
      <div className="relative z-30 bg-canvas">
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

      {/* 4. Secondary Feature Crops / Frame Sequence removed from duplicate #anatomy */}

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

      {/* 6. Specs — Foundry Monograph 4/8 sticky macro rail */}
      <section
        id="specs"
        className="border-b border-[#1C140E]/25 py-16 text-[#1C140E] md:py-24"
        style={{
          background: 'linear-gradient(180deg, #EFE8DA 0%, #E8DEC9 100%)',
          fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif',
        }}
      >
        <div className="mx-auto grid w-full max-w-[1360px] grid-cols-1 items-start gap-12 px-6 md:px-12 lg:grid-cols-12 lg:gap-16 2xl:px-[96px]">
          <aside className="lg:sticky lg:top-24 lg:col-span-4">
            <h2 className="text-[30px] leading-[1.08] font-normal tracking-[-0.02em] text-[#1C140E] md:text-[38px]">
              Specification sheets
            </h2>
            <p className="mt-3 max-w-[34ch] text-[15px] leading-[1.55] text-[#4F4236]">
              Every dimension, alloy wall thickness, and shipping fee disclosed
              before checkout opens.
            </p>
            <div className="mt-6 flex aspect-square w-full max-w-[340px] items-center justify-center border-t border-b border-[#1C140E]/25 bg-[#E3D9C4] p-4">
              <img
                src={assetUrl('frames/thumb-filter-base.webp')}
                alt="Overhead macro of the 0.8 mm gravity perforation plate"
                width={1200}
                height={1200}
                loading="lazy"
                className="h-full w-full object-contain mix-blend-multiply"
              />
            </div>
            <p className="mt-2.5 font-mono text-[12px] text-[#665647]">
              Overhead detail — 0.8 mm drilled gravity grid
            </p>
          </aside>

          <div className="flex flex-col gap-12 lg:col-span-8">
            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#1C140E]">
                Capacity and pricing
              </h3>
              <table className="mt-4 w-full border-collapse border-t-2 border-b border-t-[#1C140E] border-b-[#1C140E]/25 text-left text-[14px]">
                <thead>
                  <tr className="border-b border-[#1C140E]/25 text-[#1C140E]">
                    <th className="py-3 pr-4 font-medium">Measure</th>
                    <th className="py-3 pr-4 font-medium">200 ml</th>
                    <th className="py-3 font-medium">350 ml</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C140E]/14 text-[#4F4236]">
                  <tr>
                    <td className="py-3.5 pr-4">Weight</td>
                    <td className="num-price py-3.5 pr-4 font-medium text-[#1C140E]">540 g</td>
                    <td className="num-price py-3.5 font-medium text-[#1C140E]">720 g</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4">Decoction yield</td>
                    <td className="py-3.5 pr-4 font-medium text-[#1C140E]">2–3 cups</td>
                    <td className="py-3.5 font-medium text-[#1C140E]">4–5 cups</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4">MRP</td>
                    <td className="num-price py-3.5 pr-4 font-medium text-[#1C140E]">{formatINR(2490)}</td>
                    <td className="num-price py-3.5 font-medium text-[#1C140E]">{formatINR(3190)}</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4">UPI price</td>
                    <td className="num-price py-3.5 pr-4 font-medium text-[#7A5B2B]">
                      {formatINR(2390)}
                    </td>
                    <td className="num-price py-3.5 font-medium text-[#7A5B2B]">
                      {formatINR(3090)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#1C140E]">
                Thin-gauge filter vs Semb No. 1
              </h3>
              <table className="mt-4 w-full border-collapse border-t-2 border-b border-t-[#1C140E] border-b-[#1C140E]/25 text-left text-[14px]">
                <thead>
                  <tr className="border-b border-[#1C140E]/25 text-[#1C140E]">
                    <th className="py-3 pr-4 font-medium">Detail</th>
                    <th className="py-3 pr-4 font-medium">Thin-gauge</th>
                    <th className="py-3 font-medium">Semb No. 1</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C140E]/14 text-[#4F4236]">
                  <tr>
                    <td className="py-3.5 pr-4">Wall thickness</td>
                    <td className="py-3.5 pr-4">~0.5 mm</td>
                    <td className="py-3.5 font-medium text-[#1C140E]">1.4 mm spun brass</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4">Interior lining</td>
                    <td className="py-3.5 pr-4">Unlined or thin coat</td>
                    <td className="py-3.5 font-medium text-[#1C140E]">Hand-tinned kalai</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4">Counter stability</td>
                    <td className="py-3.5 pr-4">Bare metal rim</td>
                    <td className="py-3.5 font-medium text-[#1C140E]">Silicone grip ring</td>
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-4">COD disclosure</td>
                    <td className="py-3.5 pr-4">Often revealed late</td>
                    <td className="py-3.5 font-medium text-[#1C140E]">₹49 shown upfront</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div>
              <h3 className="text-[20px] font-medium tracking-[-0.01em] text-[#1C140E]">
                Shipping and returns
              </h3>
              <dl className="mt-4 divide-y divide-[#1C140E]/14 border-t-2 border-b border-t-[#1C140E] border-b-[#1C140E]/25 text-[14px]">
                <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row">
                  <dt className="font-medium text-[#1C140E]">Prepaid orders (UPI, Cards, Netbanking)</dt>
                  <dd className="font-medium text-[#7A5B2B]">Free shipping</dd>
                </div>
                <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row">
                  <dt className="font-medium text-[#1C140E]">Cash on Delivery handling fee</dt>
                  <dd className="num-price font-medium text-[#7A5B2B]">₹49 upfront</dd>
                </div>
                <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row">
                  <dt className="font-medium text-[#1C140E]">Return window (unused condition)</dt>
                  <dd className="text-[#4F4236]">7 days from delivery</dd>
                </div>
                <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row">
                  <dt className="font-medium text-[#1C140E]">Refund processing timeline</dt>
                  <dd className="text-[#4F4236]">5–7 business days</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section — Open two-column owner's manual grid (6 exact 12-word regex H2 headings) */}
      <section
        id="faq"
        className="border-b border-[#1C140E]/20 bg-[#E8DEC9] py-16 text-[#1C140E] md:py-24"
        style={{ fontFamily: '"Nippo", "IBM Plex Sans", "Noto Sans", system-ui, sans-serif' }}
      >
        <div className="mx-auto w-full max-w-[1360px] px-6 md:px-12 2xl:px-[96px]">
          <div className="mb-10 flex flex-col gap-2 border-b border-[#1C140E] pb-5 md:flex-row md:items-baseline md:justify-between">
            <h2 className="text-[28px] leading-[1.08] font-normal tracking-[-0.02em] text-[#1C140E] md:text-[34px]">
              Owner’s manual and orders
            </h2>
            <span className="text-[14px] text-[#4F4236]">
              Six plain answers, open on the page
            </span>
          </div>

          <div className="grid grid-cols-1 gap-x-14 gap-y-9 md:grid-cols-2">
            {FAQS.map((item) => (
              <article key={item.question} className="border-t border-[#B8914A] pt-4">
                <h2 className="text-[18px] leading-[1.28] font-medium text-[#1C140E] md:text-[19px]">
                  {item.question}
                </h2>
                <p className="mt-2.5 text-[15px] leading-[1.6] text-[#4F4236]">
                  {item.answer}
                </p>
              </article>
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
    </div>
  );
}
